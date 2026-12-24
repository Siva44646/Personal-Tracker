"""Regression Metrics and Boundary Tests (Week 04).

This script:
1. Defines a simple, beginner-friendly function to compute MAE, MSE, RMSE, and R^2.
2. Evaluates a small synthetic example with 12 observations.
3. Compares the manual NumPy calculations against scikit-learn metrics.
4. Prints a brief explanation based on the actual computed values.
5. Runs simple boundary tests for empty input, single value, zero/negative values,
   and duplicate values (plus length mismatch).
6. Saves text output, CSV data, and a chart to outputs/ and screenshots/.
"""

from pathlib import Path
import shutil
import unittest

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUTPUTS_DIR = PROJECT_ROOT / "outputs"
SCREENSHOTS_DIR = PROJECT_ROOT / "screenshots"


def compute_regression_metrics(y_true, y_pred) -> dict[str, float | None]:
    """Compute MAE, MSE, RMSE, and R^2 with explicit boundary handling.

    - Raises ValueError for empty inputs or mismatched lengths.
    - Returns r2=None when there are fewer than 2 samples or when y_true has
      zero variance (all actual values are identical), because R^2 is undefined.
    """
    actual = np.asarray(y_true, dtype=float)
    predicted = np.asarray(y_pred, dtype=float)

    if actual.ndim != 1 or predicted.ndim != 1:
        raise ValueError("Inputs must be 1D sequences of numbers.")
    if actual.size == 0 or predicted.size == 0:
        raise ValueError("Input arrays cannot be empty.")
    if actual.size != predicted.size:
        raise ValueError("y_true and y_pred must have the same length.")

    errors = actual - predicted
    mae = float(np.mean(np.abs(errors)))
    mse = float(np.mean(errors ** 2))
    rmse = float(np.sqrt(mse))

    if actual.size < 2:
        r2 = None
    else:
        ss_res = float(np.sum(errors ** 2))
        ss_tot = float(np.sum((actual - np.mean(actual)) ** 2))
        r2 = None if np.isclose(ss_tot, 0.0) else float(1.0 - (ss_res / ss_tot))

    return {"MAE": mae, "MSE": mse, "RMSE": rmse, "R2": r2}


class TestRegressionMetricsBoundaries(unittest.TestCase):
    """Simple boundary tests for compute_regression_metrics()."""

    def test_empty_input(self) -> None:
        with self.assertRaises(ValueError):
            compute_regression_metrics([], [])

    def test_length_mismatch(self) -> None:
        with self.assertRaises(ValueError):
            compute_regression_metrics([1, 2, 3], [1, 2])

    def test_single_value(self) -> None:
        metrics = compute_regression_metrics([10], [12])
        self.assertAlmostEqual(metrics["MAE"], 2.0)
        self.assertAlmostEqual(metrics["MSE"], 4.0)
        self.assertAlmostEqual(metrics["RMSE"], 2.0)
        self.assertIsNone(metrics["R2"])

    def test_single_value_exact(self) -> None:
        metrics = compute_regression_metrics([10], [10])
        self.assertAlmostEqual(metrics["MAE"], 0.0)
        self.assertAlmostEqual(metrics["MSE"], 0.0)
        self.assertAlmostEqual(metrics["RMSE"], 0.0)
        self.assertIsNone(metrics["R2"])

    def test_zero_and_negative_values(self) -> None:
        y_true = [0, -2, -5, 3, -1]
        y_pred = [0, -1, -6, 2, -2]
        metrics = compute_regression_metrics(y_true, y_pred)

        self.assertAlmostEqual(metrics["MAE"], mean_absolute_error(y_true, y_pred))
        self.assertAlmostEqual(metrics["MSE"], mean_squared_error(y_true, y_pred))
        self.assertAlmostEqual(
            metrics["RMSE"], np.sqrt(mean_squared_error(y_true, y_pred))
        )
        self.assertAlmostEqual(metrics["R2"], r2_score(y_true, y_pred))

    def test_duplicate_constant_values_exact(self) -> None:
        metrics = compute_regression_metrics([5, 5, 5, 5], [5, 5, 5, 5])
        self.assertAlmostEqual(metrics["MAE"], 0.0)
        self.assertAlmostEqual(metrics["MSE"], 0.0)
        self.assertAlmostEqual(metrics["RMSE"], 0.0)
        self.assertIsNone(metrics["R2"])

    def test_duplicate_constant_values_with_error(self) -> None:
        metrics = compute_regression_metrics([5, 5, 5, 5], [4, 4, 4, 4])
        self.assertAlmostEqual(metrics["MAE"], 1.0)
        self.assertAlmostEqual(metrics["MSE"], 1.0)
        self.assertAlmostEqual(metrics["RMSE"], 1.0)
        self.assertIsNone(metrics["R2"])

    def test_duplicate_values_with_variance(self) -> None:
        y_true = [2, 2, 4, 4, 6, 6]
        y_pred = [2.5, 1.5, 4.0, 3.5, 5.5, 6.5]
        metrics = compute_regression_metrics(y_true, y_pred)

        self.assertAlmostEqual(metrics["MAE"], mean_absolute_error(y_true, y_pred))
        self.assertAlmostEqual(metrics["MSE"], mean_squared_error(y_true, y_pred))
        self.assertAlmostEqual(
            metrics["RMSE"], np.sqrt(mean_squared_error(y_true, y_pred))
        )
        self.assertAlmostEqual(metrics["R2"], r2_score(y_true, y_pred))


def save_regression_plot(df: pd.DataFrame, out_path: Path) -> None:
    """Create a 2-panel figure showing Actual vs. Predicted and Residuals."""
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.5))

    y_true = df["actual_score"].to_numpy()
    y_pred = df["predicted_score"].to_numpy()
    residuals = df["residual"].to_numpy()

    min_val = min(y_true.min(), y_pred.min()) - 3
    max_val = max(y_true.max(), y_pred.max()) + 3

    axes[0].scatter(y_true, y_pred, color="tab:blue", s=65, edgecolor="black", zorder=3)
    axes[0].plot(
        [min_val, max_val],
        [min_val, max_val],
        linestyle="--",
        color="tab:red",
        label="Perfect prediction (y = x)",
    )
    axes[0].set_xlabel("Actual Score")
    axes[0].set_ylabel("Predicted Score")
    axes[0].set_title("Actual vs. Predicted Exam Scores")
    axes[0].set_xlim(min_val, max_val)
    axes[0].set_ylim(min_val, max_val)
    axes[0].grid(True, linestyle="--", alpha=0.5)
    axes[0].legend()

    obs = df["observation"].to_numpy()
    axes[1].bar(obs, residuals, color="tab:orange", edgecolor="black")
    axes[1].axhline(0, color="black", linewidth=1)
    axes[1].set_xlabel("Observation")
    axes[1].set_ylabel("Residual (Actual - Predicted)")
    axes[1].set_title("Prediction Residuals")
    axes[1].set_xticks(obs)
    axes[1].grid(True, axis="y", linestyle="--", alpha=0.5)

    fig.suptitle("Synthetic Regression Example (12 Observations)")
    fig.tight_layout()
    fig.savefig(out_path, dpi=150)
    plt.close(fig)


def run_boundary_tests() -> tuple[int, bool, str]:
    """Run unit tests and capture formatted results."""
    import io

    stream = io.StringIO()
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(
        TestRegressionMetricsBoundaries
    )
    runner = unittest.TextTestRunner(stream=stream, verbosity=2)
    result = runner.run(suite)
    return result.testsRun, result.wasSuccessful(), stream.getvalue().strip()


def main() -> None:
    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
    SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)

    # Synthetic numerical example: 12 students' actual vs. predicted exam scores (0-100).
    actual_scores = [45, 52, 58, 61, 66, 70, 74, 79, 82, 88, 91, 95]
    predicted_scores = [48, 50, 61, 59, 64, 73, 72, 85, 80, 86, 94, 92]

    df = pd.DataFrame(
        {
            "observation": list(range(1, len(actual_scores) + 1)),
            "actual_score": actual_scores,
            "predicted_score": predicted_scores,
        }
    )
    df["residual"] = df["actual_score"] - df["predicted_score"]
    df["abs_error"] = df["residual"].abs()
    df["squared_error"] = df["residual"] ** 2

    metrics = compute_regression_metrics(actual_scores, predicted_scores)
    sk_mae = mean_absolute_error(actual_scores, predicted_scores)
    sk_mse = mean_squared_error(actual_scores, predicted_scores)
    sk_rmse = float(np.sqrt(sk_mse))
    sk_r2 = r2_score(actual_scores, predicted_scores)

    report_lines: list[str] = []

    def log(text: str = "") -> None:
        print(text)
        report_lines.append(text)

    log("Week 04 - Regression Metrics (Synthetic Example)")
    log("================================================")
    log("Dataset: 12 synthetic actual vs. predicted exam scores (0-100 scale).")
    log()
    log(df.to_string(index=False))
    log()
    log("Computed Metrics (Manual NumPy Formulas vs. Scikit-learn)")
    log("---------------------------------------------------------")
    log(f"  MAE  : {metrics['MAE']:.4f}  (sklearn: {sk_mae:.4f})")
    log(f"  MSE  : {metrics['MSE']:.4f}  (sklearn: {sk_mse:.4f})")
    log(f"  RMSE : {metrics['RMSE']:.4f}  (sklearn: {sk_rmse:.4f})")
    log(f"  R^2  : {metrics['R2']:.4f}  (sklearn: {sk_r2:.4f})")
    log()
    log("Brief Interpretation")
    log("--------------------")
    log(
        f"  - MAE ({metrics['MAE']:.4f}): On average, predictions differ from the "
        f"actual scores by {metrics['MAE']:.2f} points."
    )
    log(
        f"  - MSE ({metrics['MSE']:.4f}): Squared errors average {metrics['MSE']:.2f} "
        "points^2, giving extra weight to larger misses (such as observation 8, off by 6 points)."
    )
    log(
        f"  - RMSE ({metrics['RMSE']:.4f}): Back in score units, the root-mean-square "
        f"error is {metrics['RMSE']:.2f} points. Because RMSE > MAE, error sizes vary slightly."
    )
    log(
        f"  - R^2 ({metrics['R2']:.4f}): The predictions explain {metrics['R2'] * 100:.2f}% "
        "of the variance in the actual exam scores."
    )
    log()

    # Run boundary tests and include output.
    tests_run, all_passed, test_log = run_boundary_tests()
    log("Boundary Tests")
    log("--------------")
    log(f"Tests run: {tests_run} | All passed: {all_passed}")
    log(test_log)

    # Save CSV, text output, and plot.
    df.to_csv(OUTPUTS_DIR / "regression_data.csv", index=False)
    (OUTPUTS_DIR / "regression_metrics_output.txt").write_text(
        "\n".join(report_lines) + "\n", encoding="utf-8"
    )

    plot_path = OUTPUTS_DIR / "regression_metrics_plot.png"
    save_regression_plot(df, plot_path)
    shutil.copy2(plot_path, SCREENSHOTS_DIR / plot_path.name)

    if not all_passed:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
