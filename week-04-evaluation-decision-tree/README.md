# Evaluation and Decision Tree

Week 04 assignment project (`week-04-evaluation-decision-tree`) demonstrating classification model evaluation with Decision Trees on the Wine dataset, regression error metrics with boundary tests on a synthetic example, and reproducible outputs.

## Project Structure

```text
week-04-evaluation-decision-tree/
│
├── README.md
├── requirements.txt
├── .gitignore
│
├── walkthrough/
│   └── walkthrough.py
│
├── independent_task/
│   ├── decision_tree.py
│   └── regression_metrics.py
│
├── outputs/
│   ├── confusion_matrix.png
│   ├── cv_results.csv
│   ├── decision_tree_comparison.png
│   ├── decision_tree_output.txt
│   ├── model_comparison.csv
│   ├── regression_data.csv
│   ├── regression_metrics_output.txt
│   ├── regression_metrics_plot.png
│   └── selected_decision_tree.png
│
└── screenshots/
    ├── confusion_matrix.png
    ├── decision_tree_comparison.png
    ├── regression_metrics_plot.png
    └── selected_decision_tree.png
```

## Walkthrough Status (Sheet 3)

`walkthrough/walkthrough.py` is kept in its own folder as requested. **Sheet 3 was not provided in the workspace**, so no walkthrough sample inputs, code, or results have been invented. Running `walkthrough/walkthrough.py` prints a clear status message explaining where to add the actual Sheet 3 content when it becomes available.

## Algorithms and Metrics Used

### Classification (`independent_task/decision_tree.py`)
- **Algorithm:** `DecisionTreeClassifier` (Scikit-learn, Gini impurity by default, `random_state=42`)
- **Cross-validation:** `StratifiedKFold(n_splits=5, shuffle=True, random_state=42)` on the development set
- **Metrics:**
  - Accuracy
  - Macro F1 (primary selection metric so all three wine classes receive equal weight)
  - Per-class Precision, Recall, and F1-score
  - Labeled Confusion Matrix

### Regression (`independent_task/regression_metrics.py`)
- **Metrics (manual NumPy formulas cross-checked with Scikit-learn):**
  - **MAE** (Mean Absolute Error)
  - **MSE** (Mean Squared Error)
  - **RMSE** (Root Mean Squared Error)
  - **R²** (Coefficient of Determination)

## Dataset Source and Provenance

1. **Wine Dataset (`sklearn.datasets.load_wine`):** Built-in Scikit-learn dataset originally from the UCI Machine Learning Repository (chemical analysis of wines grown in the same region in Italy, derived from three different cultivars).
   - 178 samples, 13 numeric features, 3 classes: `class_0` (59), `class_1` (71), `class_2` (48).
2. **Synthetic Regression Example:** 12 manually created actual vs. predicted exam scores (0–100 scale) defined directly inside `independent_task/regression_metrics.py`. This dataset is synthetic and used only to demonstrate regression metric calculations and boundary tests.

## Train / Development / Test Split Strategy

The Wine dataset is split using two stratified `train_test_split` calls (`random_state=42`) so class proportions remain balanced across all splits:

| Split | Share | Samples | `class_0` | `class_1` | `class_2` |
| --- | :---: | :---: | :---: | :---: | :---: |
| Training | 60% | 106 | 35 | 42 | 29 |
| Development | 20% | 36 | 12 | 14 | 10 |
| Held-out Test | 20% | 36 | 12 | 15 | 9 |

## Model Comparison and Selected Configuration

### Depths 1, 3, 5, and Unrestricted

| Model | `max_depth` Setting | Actual Depth | Leaves | Train Accuracy | Dev Accuracy | Train Macro F1 | Dev Macro F1 | F1 Gap (Train − Dev) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `depth=1` | `1` | 1 | 2 | 0.6509 | 0.6389 | 0.5163 | 0.5095 | 0.0068 |
| `depth=3` | `3` | 3 | 5 | 0.9906 | 1.0000 | 0.9903 | 1.0000 | -0.0097 |
| `depth=5` | `5` | 4 | 6 | 1.0000 | 0.9722 | 1.0000 | 0.9740 | 0.0260 |
| `unrestricted` | `None` | 4 | 6 | 1.0000 | 0.9722 | 1.0000 | 0.9740 | 0.0260 |

- **Shallow (`depth=1`) vs. Unrestricted (`None`):** The depth-1 tree underfits badly (`train_f1=0.5163`, `dev_f1=0.5095`) because a single split can only create 2 leaves for 3 classes. The unrestricted tree reaches depth 4 with 6 leaves and memorizes the training set (`train_f1=1.0000`), while its development macro F1 drops slightly to `0.9740` (gap `0.0260`).

![Decision Tree Comparison](outputs/decision_tree_comparison.png)

### Development Set Cross-Validation (`max_depth` × `min_samples_leaf`)

5-fold stratified cross-validation was run **only on the development set** (36 samples) across `max_depth ∈ {1, 3, 5, None}` and `min_samples_leaf ∈ {1, 2, 4}` using macro F1:

- All nine configurations with `max_depth` in `{3, 5, None}` achieved the top mean CV macro F1 of **0.8260 (± 0.1474)** (see `outputs/cv_results.csv` for all 12 rows).
- All three `max_depth=1` configurations scored **0.4867 (± 0.0938)**.
- Breaking ties in favor of the simplest regularized tree selected:
  - **`max_depth = 3`**
  - **`min_samples_leaf = 4`**

![Selected Decision Tree](outputs/selected_decision_tree.png)

## Actual Results

### Held-Out Test Set (Selected Model: `max_depth=3, min_samples_leaf=4`)

- **Actual tree depth:** 3
- **Number of leaves:** 5
- **Test Accuracy:** `0.9722` (35 / 36 correct)
- **Test Macro F1:** `0.9748`

#### Labeled Confusion Matrix

| | Pred `class_0` | Pred `class_1` | Pred `class_2` |
| --- | :---: | :---: | :---: |
| **Actual `class_0`** | 11 | 1 | 0 |
| **Actual `class_1`** | 0 | 15 | 0 |
| **Actual `class_2`** | 0 | 0 | 9 |

![Test Confusion Matrix](outputs/confusion_matrix.png)

#### Per-Class Precision, Recall, and F1

| Class | Precision | Recall | F1-score | Support |
| --- | :---: | :---: | :---: | :---: |
| `class_0` | 1.0000 | 0.9167 | 0.9565 | 12 |
| `class_1` | 0.9375 | 1.0000 | 0.9677 | 15 |
| `class_2` | 1.0000 | 1.0000 | 1.0000 | 9 |
| **Macro avg** | **0.9792** | **0.9722** | **0.9748** | **36** |

### Regression Metrics (12 Synthetic Observations)

| Metric | Manual NumPy | Scikit-learn |
| --- | :---: | :---: |
| MAE | `2.7500` | `2.7500` |
| MSE | `8.7500` | `8.7500` |
| RMSE | `2.9580` | `2.9580` |
| R² | `0.9623` | `0.9623` |

- On average, predictions miss the actual score by **2.75 points** (MAE).
- **MSE (`8.7500`)** and **RMSE (`2.9580`)** penalize larger errors more heavily (such as observation 8, off by 6 points). Because RMSE > MAE, error magnitudes vary slightly.
- **R² (`0.9623`)** means the predictions explain **96.23%** of the variance in the synthetic actual scores.
- **Boundary tests:** All **8** unit tests passed (empty input, length mismatch, single value, exact single value, zero and negative values, duplicate constant exact values, duplicate constant values with error, and duplicate values with variance).

![Regression Metrics Plot](outputs/regression_metrics_plot.png)

## Observations

1. **Depth 1 underfits, while deeper trees risk mild overfitting:** Increasing `max_depth` from `1` to `3` raised development macro F1 sharply from `0.5095` to `1.0000`. Allowing the tree to grow further (`depth=5` and `unrestricted`, both reaching actual depth 4) pushed training macro F1 to `1.0000` while development macro F1 dipped slightly to `0.9740`, showing that the extra split did not help generalization.
2. **Small development sets produce noisy, tied cross-validation scores:** On the 36-sample development set, every configuration with `max_depth >= 3` produced the exact same 5-fold CV macro F1 (`0.8260 ± 0.1474`), whereas the full-train-set model reached `0.9748` on the held-out test set. Tie-breaking toward a simpler tree (`max_depth=3, min_samples_leaf=4`) kept the final model easy to interpret and accurate.
3. **RMSE penalizes single larger errors more than MAE:** In the synthetic regression example, 11 of 12 residuals have magnitude 2 or 3, and only observation 8 has magnitude 6. Squaring errors pushed RMSE (`2.9580`) above MAE (`2.7500`).

## One Classification Mistake

- **Test sample:** Test position `34` (original dataset row `21`)
- **Actual class:** `class_0` (label `0`)
- **Predicted class:** `class_1` (label `1`)
- **Decision path followed:**
  1. `color_intensity = 4.500 > 3.460` (closer to `class_0` mean `5.640` than `class_1` mean `2.955`)
  2. `flavanoids = 2.410 > 2.095` (closer to `class_1` mean `2.008` than `class_0` mean `2.953`)
  3. `proline = 770.000 <= 782.500` (closer to `class_1` mean `525.429` than `class_0` mean `1136.286`)
  4. Reached leaf 7 with training class proportions: `class_0=0.25`, `class_1=0.75`, `class_2=0.00`
- **Why it happened:** A Decision Tree makes hard, axis-aligned threshold cuts. Although this wine's `color_intensity` resembled `class_0`, its `flavanoids` and especially its `proline` (`770.0`) fell just below the `782.5` threshold into a small leaf dominated by `class_1` training samples (3 `class_1` vs. 1 `class_0`).

## Why the Test Set Should Not Be Used for Tuning

The held-out test set acts as an unbiased estimate of how well the final model will generalize to completely unseen data. If you tune hyperparameters (`max_depth`, `min_samples_leaf`, etc.) or pick models by repeatedly checking test performance, information from the test set leaks into model selection. The reported test score then becomes overly optimistic and no longer reflects real-world performance.

## Installation and Execution

1. Create and activate a virtual environment (optional, recommended):
   ```bash
   python -m venv .venv
   # Windows (PowerShell)
   .venv\Scripts\Activate.ps1
   # macOS / Linux
   source .venv/bin/activate
   ```
2. Install the required libraries:
   ```bash
   pip install -r requirements.txt
   ```
3. Run each script from the repository root:
   ```bash
   python walkthrough/walkthrough.py
   python independent_task/decision_tree.py
   python independent_task/regression_metrics.py
   ```

All generated text reports, CSV files, and charts are saved inside `outputs/` (and charts are copied to `screenshots/`).

## Limitations

- **Small dataset size:** The Wine dataset has only 178 samples (36 in dev, 36 in test), so a single misclassified sample changes accuracy by ~2.8 percentage points, and 5-fold CV on the dev set has high standard deviation (`± 0.1474`).
- **Single random split:** Results depend on `random_state=42`; different random splits can shift thresholds and test scores slightly.
- **High variance of single Decision Trees:** One tree with axis-aligned splits can be sensitive to boundary samples (like row 21 falling at `proline=770.0 <= 782.5`).
- **Synthetic regression data:** The 12-observation exam score dataset is illustrative and does not come from a real study or trained regression model.
- **Walkthrough pending:** `walkthrough/walkthrough.py` awaits the actual Sheet 3 code and sample inputs.
