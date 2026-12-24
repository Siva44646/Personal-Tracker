"""Independent Classification Task: Decision Tree on the Wine dataset.

This script:
1. Loads the built-in scikit-learn Wine dataset.
2. Splits it into stratified train (60%), development (20%), and test (20%) sets.
3. Trains Decision Trees with max_depth = 1, 3, and 5, plus an unrestricted tree.
4. Compares shallow vs. unrestricted trees (underfitting vs. overfitting).
5. Runs a small stratified cross-validation search over max_depth and
   min_samples_leaf on the development set ONLY (never touching the test set).
6. Selects the best configuration using macro F1.
7. Evaluates the selected model on the held-out test set.
8. Displays a labeled confusion matrix, macro F1, per-class precision/recall/F1,
   and analyzes at least one incorrect prediction (if any occur).
9. Saves text outputs, CSV tables, and charts to outputs/ and screenshots/.
"""

from pathlib import Path
import shutil

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.datasets import load_wine
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text, plot_tree

RANDOM_STATE = 42
PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUTPUTS_DIR = PROJECT_ROOT / "outputs"
SCREENSHOTS_DIR = PROJECT_ROOT / "screenshots"


def evaluate_model(model, X_train, y_train, X_dev, y_dev, label: str) -> dict:
    """Fit a tree on train data and measure train and development performance."""
    model.fit(X_train, y_train)
    train_pred = model.predict(X_train)
    dev_pred = model.predict(X_dev)

    train_acc = accuracy_score(y_train, train_pred)
    dev_acc = accuracy_score(y_dev, dev_pred)
    train_f1 = f1_score(y_train, train_pred, average="macro")
    dev_f1 = f1_score(y_dev, dev_pred, average="macro")

    return {
        "model": label,
        "max_depth_setting": "None" if model.max_depth is None else str(model.max_depth),
        "actual_depth": int(model.get_depth()),
        "n_leaves": int(model.get_n_leaves()),
        "train_accuracy": round(train_acc, 4),
        "dev_accuracy": round(dev_acc, 4),
        "train_macro_f1": round(train_f1, 4),
        "dev_macro_f1": round(dev_f1, 4),
        "acc_gap_train_minus_dev": round(train_acc - dev_acc, 4),
        "f1_gap_train_minus_dev": round(train_f1 - dev_f1, 4),
    }


def save_depth_comparison_plot(comparison_df: pd.DataFrame, out_path: Path) -> None:
    """Plot training vs. development accuracy and macro F1 across tree depths."""
    labels = comparison_df["model"].tolist()
    x = np.arange(len(labels))

    fig, axes = plt.subplots(1, 2, figsize=(11, 4.5))

    axes[0].plot(x, comparison_df["train_accuracy"], marker="o", label="Train Accuracy")
    axes[0].plot(x, comparison_df["dev_accuracy"], marker="s", label="Dev Accuracy")
    axes[0].set_xticks(x)
    axes[0].set_xticklabels(labels, rotation=15)
    axes[0].set_ylim(0.5, 1.05)
    axes[0].set_ylabel("Accuracy")
    axes[0].set_title("Accuracy by Tree Depth")
    axes[0].grid(True, linestyle="--", alpha=0.5)
    axes[0].legend()

    axes[1].plot(x, comparison_df["train_macro_f1"], marker="o", label="Train Macro F1")
    axes[1].plot(x, comparison_df["dev_macro_f1"], marker="s", label="Dev Macro F1")
    axes[1].set_xticks(x)
    axes[1].set_xticklabels(labels, rotation=15)
    axes[1].set_ylim(0.5, 1.05)
    axes[1].set_ylabel("Macro F1")
    axes[1].set_title("Macro F1 by Tree Depth")
    axes[1].grid(True, linestyle="--", alpha=0.5)
    axes[1].legend()

    fig.suptitle("Decision Tree Train vs. Development Performance (Wine Dataset)")
    fig.tight_layout()
    fig.savefig(out_path, dpi=150)
    plt.close(fig)


def save_confusion_matrix_plot(
    cm: np.ndarray, class_names: list[str], out_path: Path
) -> None:
    """Save a labeled confusion matrix heatmap for the held-out test set."""
    fig, ax = plt.subplots(figsize=(6, 5))
    im = ax.imshow(cm, interpolation="nearest", cmap="Blues")
    fig.colorbar(im, ax=ax)

    ax.set(
        xticks=np.arange(len(class_names)),
        yticks=np.arange(len(class_names)),
        xticklabels=class_names,
        yticklabels=class_names,
        xlabel="Predicted Label",
        ylabel="Actual Label",
        title="Test Set Confusion Matrix (Selected Decision Tree)",
    )

    thresh = cm.max() / 2.0
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            ax.text(
                j,
                i,
                format(cm[i, j], "d"),
                ha="center",
                va="center",
                color="white" if cm[i, j] > thresh else "black",
                fontsize=12,
                fontweight="bold",
            )

    fig.tight_layout()
    fig.savefig(out_path, dpi=150)
    plt.close(fig)


def save_tree_plot(
    model: DecisionTreeClassifier,
    feature_names: list[str],
    class_names: list[str],
    out_path: Path,
) -> None:
    """Visualize the selected Decision Tree."""
    fig, ax = plt.subplots(figsize=(14, 7))
    plot_tree(
        model,
        feature_names=feature_names,
        class_names=class_names,
        filled=True,
        rounded=True,
        fontsize=9,
        ax=ax,
    )
    ax.set_title(
        f"Selected Decision Tree (max_depth={model.max_depth}, "
        f"min_samples_leaf={model.min_samples_leaf})"
    )
    fig.tight_layout()
    fig.savefig(out_path, dpi=150)
    plt.close(fig)


def explain_misclassification(
    model: DecisionTreeClassifier,
    X_train: pd.DataFrame,
    y_train: np.ndarray,
    X_test: pd.DataFrame,
    y_test: np.ndarray,
    test_pred: np.ndarray,
    class_names: list[str],
) -> list[str]:
    """Build a beginner-friendly explanation of at least one wrong prediction."""
    lines: list[str] = []
    mis_positions = np.where(test_pred != y_test)[0]

    if len(mis_positions) == 0:
        lines.append("No incorrect predictions occurred on the held-out test set.")
        return lines

    lines.append(
        f"Total incorrect predictions on test set: {len(mis_positions)} / {len(y_test)}"
    )

    pos = int(mis_positions[0])
    original_index = int(X_test.index[pos])
    sample = X_test.iloc[pos]
    actual_idx = int(y_test[pos])
    pred_idx = int(test_pred[pos])

    lines.append("")
    lines.append(f"Example Mistake (Test Position {pos}, Original Dataset Row {original_index}):")
    lines.append(f"  Actual class    : {class_names[actual_idx]} (label {actual_idx})")
    lines.append(f"  Predicted class : {class_names[pred_idx]} (label {pred_idx})")

    # Trace the exact decision path used by the tree for this sample.
    tree = model.tree_
    feature_names = X_test.columns.tolist()
    node_indicator = model.decision_path(X_test.iloc[[pos]])
    node_indices = node_indicator.indices
    used_features: list[str] = []

    lines.append("  Decision path followed:")
    for node_id in node_indices:
        if tree.feature[node_id] != -2:  # Not a leaf node
            fname = feature_names[tree.feature[node_id]]
            threshold = tree.threshold[node_id]
            fval = float(sample[fname])
            direction = "<=" if fval <= threshold else ">"
            lines.append(f"    - {fname} = {fval:.3f} {direction} {threshold:.3f}")
            if fname not in used_features:
                used_features.append(fname)
        else:
            counts = tree.value[node_id][0]
            lines.append(
                f"    -> Reached leaf {node_id} with training class proportions: "
                + ", ".join(
                    f"{class_names[i]}={counts[i]:.2f}" for i in range(len(class_names))
                )
            )

    # Compare the sample's split feature values to training class means.
    lines.append("  Feature comparison against training-set class means:")
    actual_means = X_train[y_train == actual_idx].mean()
    pred_means = X_train[y_train == pred_idx].mean()
    for fname in used_features:
        fval = float(sample[fname])
        a_mean = float(actual_means[fname])
        p_mean = float(pred_means[fname])
        closer = (
            class_names[pred_idx]
            if abs(fval - p_mean) < abs(fval - a_mean)
            else class_names[actual_idx]
        )
        lines.append(
            f"    - {fname}: sample={fval:.3f}, "
            f"{class_names[actual_idx]} mean={a_mean:.3f}, "
            f"{class_names[pred_idx]} mean={p_mean:.3f} (closer to {closer})"
        )

    lines.append(
        "  Explanation: The decision tree relies on axis-aligned threshold rules. "
        "This sample had split-feature values that crossed into the region dominated by "
        f"{class_names[pred_idx]} in the training set, so the tree predicted "
        f"{class_names[pred_idx]} instead of {class_names[actual_idx]}."
    )

    if len(mis_positions) > 1:
        lines.append("")
        lines.append("  Other misclassified test samples:")
        for other_pos in mis_positions[1:]:
            other_pos = int(other_pos)
            lines.append(
                f"    - Test position {other_pos} (row {int(X_test.index[other_pos])}): "
                f"actual={class_names[int(y_test[other_pos])]}, "
                f"predicted={class_names[int(test_pred[other_pos])]}"
            )

    return lines


def main() -> None:
    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
    SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)

    report_lines: list[str] = []

    def log(text: str = "") -> None:
        print(text)
        report_lines.append(text)

    # 1. Load Wine dataset from scikit-learn.
    wine = load_wine(as_frame=True)
    X = wine.data
    y = wine.target.to_numpy()
    feature_names = wine.feature_names
    class_names = wine.target_names.tolist()

    log("Week 04 - Decision Tree Classification on the Wine Dataset")
    log("==========================================================")
    log(f"Total samples : {X.shape[0]}")
    log(f"Total features: {X.shape[1]}")
    log(f"Classes       : {class_names}")
    unique, counts = np.unique(y, return_counts=True)
    log(
        "Class counts  : "
        + ", ".join(f"{class_names[u]}={c}" for u, c in zip(unique, counts))
    )
    log()

    # 2. Stratified split: 60% train, 20% development, 20% test.
    X_train, X_temp, y_train, y_temp = train_test_split(
        X, y, test_size=0.40, stratify=y, random_state=RANDOM_STATE
    )
    X_dev, X_test, y_dev, y_test = train_test_split(
        X_temp, y_temp, test_size=0.50, stratify=y_temp, random_state=RANDOM_STATE
    )

    log("Stratified Train / Development / Test Split (60% / 20% / 20%)")
    log("-------------------------------------------------------------")
    for split_name, y_split in [("Train", y_train), ("Dev", y_dev), ("Test", y_test)]:
        u, c = np.unique(y_split, return_counts=True)
        dist = ", ".join(f"{class_names[ui]}={ci}" for ui, ci in zip(u, c))
        log(f"  {split_name:<5}: {len(y_split):3d} samples ({dist})")
    log()

    # 3. Train Decision Trees with depths 1, 3, 5, and unrestricted (None).
    depth_configs = [
        ("depth=1", 1),
        ("depth=3", 3),
        ("depth=5", 5),
        ("unrestricted", None),
    ]
    comparison_rows = []
    for label, depth in depth_configs:
        clf = DecisionTreeClassifier(max_depth=depth, random_state=RANDOM_STATE)
        comparison_rows.append(evaluate_model(clf, X_train, y_train, X_dev, y_dev, label))

    comparison_df = pd.DataFrame(comparison_rows)
    comparison_csv_path = OUTPUTS_DIR / "model_comparison.csv"
    comparison_df.to_csv(comparison_csv_path, index=False)

    log("Model Comparison: Depths 1, 3, 5, and Unrestricted")
    log("--------------------------------------------------")
    log(comparison_df.to_string(index=False))
    log()

    # 4. Shallow vs. unrestricted tree comparison.
    shallow_row = comparison_df[comparison_df["model"] == "depth=1"].iloc[0]
    unrest_row = comparison_df[comparison_df["model"] == "unrestricted"].iloc[0]
    log("Shallow Tree (depth=1) vs. Unrestricted Tree (max_depth=None)")
    log("-------------------------------------------------------------")
    log(
        f"  Shallow (depth=1)     : actual_depth={shallow_row['actual_depth']}, "
        f"leaves={shallow_row['n_leaves']}, "
        f"train_f1={shallow_row['train_macro_f1']:.4f}, "
        f"dev_f1={shallow_row['dev_macro_f1']:.4f}, "
        f"gap={shallow_row['f1_gap_train_minus_dev']:.4f}"
    )
    log(
        f"  Unrestricted (None)   : actual_depth={unrest_row['actual_depth']}, "
        f"leaves={unrest_row['n_leaves']}, "
        f"train_f1={unrest_row['train_macro_f1']:.4f}, "
        f"dev_f1={unrest_row['dev_macro_f1']:.4f}, "
        f"gap={unrest_row['f1_gap_train_minus_dev']:.4f}"
    )
    log()

    # 5. Small grid search using stratified cross-validation on the development set ONLY.
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    depth_grid = [1, 3, 5, None]
    leaf_grid = [1, 2, 4]
    cv_rows = []

    for depth in depth_grid:
        for min_leaf in leaf_grid:
            clf = DecisionTreeClassifier(
                max_depth=depth,
                min_samples_leaf=min_leaf,
                random_state=RANDOM_STATE,
            )
            scores = cross_val_score(clf, X_dev, y_dev, cv=cv, scoring="f1_macro")
            cv_rows.append(
                {
                    "max_depth": "None" if depth is None else str(depth),
                    "depth_sort": 99 if depth is None else depth,
                    "min_samples_leaf": min_leaf,
                    "cv_mean_macro_f1": round(float(scores.mean()), 4),
                    "cv_std_macro_f1": round(float(scores.std()), 4),
                }
            )

    # Sort by highest CV macro F1; break ties by preferring simpler trees.
    cv_df = pd.DataFrame(cv_rows).sort_values(
        by=["cv_mean_macro_f1", "depth_sort", "min_samples_leaf"],
        ascending=[False, True, False],
    ).drop(columns=["depth_sort"]).reset_index(drop=True)

    cv_csv_path = OUTPUTS_DIR / "cv_results.csv"
    cv_df.to_csv(cv_csv_path, index=False)

    log("Development Set 5-Fold Stratified Cross-Validation (Metric: Macro F1)")
    log("---------------------------------------------------------------------")
    log(cv_df.to_string(index=False))
    log()

    best_row = cv_df.iloc[0]
    best_depth = None if best_row["max_depth"] == "None" else int(best_row["max_depth"])
    best_min_leaf = int(best_row["min_samples_leaf"])

    log("Selected Model Configuration (by Dev CV Macro F1)")
    log("-------------------------------------------------")
    log(f"  max_depth        : {best_depth}")
    log(f"  min_samples_leaf : {best_min_leaf}")
    log(
        f"  dev CV macro F1  : {best_row['cv_mean_macro_f1']:.4f} "
        f"(+/- {best_row['cv_std_macro_f1']:.4f})"
    )
    log()

    # 6. Train the selected configuration on X_train and evaluate ONCE on X_test.
    selected_model = DecisionTreeClassifier(
        max_depth=best_depth,
        min_samples_leaf=best_min_leaf,
        random_state=RANDOM_STATE,
    )
    selected_model.fit(X_train, y_train)
    test_pred = selected_model.predict(X_test)

    test_acc = accuracy_score(y_test, test_pred)
    test_macro_f1 = f1_score(y_test, test_pred, average="macro")
    cm = confusion_matrix(y_test, test_pred)
    cm_df = pd.DataFrame(
        cm,
        index=[f"Actual {c}" for c in class_names],
        columns=[f"Pred {c}" for c in class_names],
    )
    cls_report = classification_report(
        y_test, test_pred, target_names=class_names, digits=4
    )

    log("Final Evaluation on Held-Out Test Set")
    log("-------------------------------------")
    log(f"  Actual tree depth : {selected_model.get_depth()}")
    log(f"  Number of leaves  : {selected_model.get_n_leaves()}")
    log(f"  Test Accuracy     : {test_acc:.4f}")
    log(f"  Test Macro F1     : {test_macro_f1:.4f}")
    log()
    log("Labeled Confusion Matrix:")
    log(cm_df.to_string())
    log()
    log("Per-Class Precision, Recall, and F1:")
    log(cls_report.strip())
    log()
    log("Selected Tree Rules:")
    log(export_text(selected_model, feature_names=feature_names).strip())
    log()

    # 7. Show and explain at least one incorrect prediction.
    log("Incorrect Prediction Analysis")
    log("-----------------------------")
    for line in explain_misclassification(
        selected_model, X_train, y_train, X_test, y_test, test_pred, class_names
    ):
        log(line)

    # 8. Save text output and plots.
    output_txt_path = OUTPUTS_DIR / "decision_tree_output.txt"
    output_txt_path.write_text("\n".join(report_lines) + "\n", encoding="utf-8")

    depth_plot_path = OUTPUTS_DIR / "decision_tree_comparison.png"
    cm_plot_path = OUTPUTS_DIR / "confusion_matrix.png"
    tree_plot_path = OUTPUTS_DIR / "selected_decision_tree.png"

    save_depth_comparison_plot(comparison_df, depth_plot_path)
    save_confusion_matrix_plot(cm, class_names, cm_plot_path)
    save_tree_plot(selected_model, feature_names, class_names, tree_plot_path)

    # Mirror the key visual charts into screenshots/ for quick presentation.
    for src in (depth_plot_path, cm_plot_path, tree_plot_path):
        shutil.copy2(src, SCREENSHOTS_DIR / src.name)


if __name__ == "__main__":
    main()
