# Single-Cell RNA-Seq Waddington Projection Visualizer

An interactive, multi-view visualization tool for exploring single-cell RNA sequencing (scRNA-seq) data from tumor samples. Built as a group project for a data visualization course (CSC 544), in collaboration with an ongoing research project on Merkel Cell Carcinoma.

The tool presents four linked views that update together as the user selects clusters, enabling a researcher to simultaneously explore cell similarity, gene expression differences, and cellular differentiation state — all in one place.

## Background

The **Waddington landscape** is a model from developmental biology that describes how a cell's differentiation potential decreases as it matures — visualized as a ball rolling downhill into a valley. Cancer often involves cells "climbing back up" this landscape (dedifferentiation), making them harder to treat. This tool uses **CytoTRACE2** scores (a deep learning-based measure of cellular potency) to project a standard 2D dimensionality-reduced cell map into a 3D Waddington-like surface, giving researchers an intuitive view of which cell clusters are most stem-like versus most differentiated.

**Dataset:** Merkel Cell Carcinoma tumor samples — 52,452 cells × 32,744 genes, processed with Seurat and CytoTRACE2.

## The Four Linked Views

All views are connected: selecting clusters in any one view automatically updates the others.

**1 — 2D Dimensionality Reduction Scatter Plot**
Displays all tumor cells projected to 2D using UMAP or t-SNE, color-coded by cluster. Clicking a row of buttons highlights specific clusters and dims the rest. Clicking the x or y axis label toggles between UMAP and t-SNE.

**2 — Marker Gene % Expression Scatter Plot**
Shows the top 50 most statistically significant differentially expressed genes between the user's selected primary cluster and all other highlighted clusters. For each gene:
- Point size encodes the magnitude of log₂ fold change
- Border color encodes direction: red = upregulated, blue = downregulated
- Fill color identifies the secondary cluster involved in the comparison

Hovering over a point reveals gene ID, log₂ fold change, and percent expression in each cluster.

**3 — 3D Waddington Projection Surface Plot**
Uses the same UMAP/t-SNE (x, y) coordinates from view 1 and adds the CytoTRACE potency score as the z-axis. Since the data only covers a sparse set of known points, KNN interpolation (k=3) is applied to generate a full grid before passing the surface to Plotly.js. Peaks represent multipotent (stem-like) cells; valleys represent terminally differentiated cells. Cluster highlights from views 1 and 3 are synchronized.

**4 — Gene Differential Expression Heatmap**
A heatmap showing how the top differentially expressed genes from view 2 behave across all clusters — not just the selected pair. Color encodes log₂ fold change on a red/blue scale calibrated to the dataset-wide min/max. Updates in sync with views 2 and 3 whenever the primary cluster or selection changes.

## Tech Stack

| Layer | Technology |
|---|---|
| Data processing | R (Seurat, CytoTRACE2) |
| Backend API | R (plumber) |
| 2D visualizations | JavaScript, D3.js |
| 3D surface plot | Plotly.js |
| Frontend | HTML, CSS |

## Getting Started

**Requirements:** R with the `plumber` package, Python 3 (for local server)

The dataset files (`tumor.json`, `markers_each.js`, `markers_pairs.js`) are too large for version control. Download them from the links below and place them in the project root:
- [tumor data file](https://drive.google.com/file/d/1uXHlsxvCLS9GFU-zzOwJGM3nev9NAfg8/view?usp=sharing)
- [JSON data](https://drive.google.com/file/d/1zAdLuwZWCSbQ9WNzIbgWO9_4fuvljIIW/view)

**Run the R API** (required for data upload functionality):
```bash
Rscript run.R
```

**Serve the frontend:**
```bash
python -m http.server 8001
```

Open `http://localhost:8001/index.html` in your browser. The visualizations will load automatically from the bundled data files.

## Project Structure

```
index.html              # App layout — four-quadrant view
script.js               # D3.js: 2D scatter plot + Waddington surface (views 1, 3)
cyto_markers_each.js    # D3.js: % expression scatter plot (view 2)
cyto_markers_pairs.js   # D3.js: differential expression heatmap (view 4)
receive.js              # Handles file upload and API communication
back.R                  # Plumber API: receives uploaded data, runs R processing
process.R               # Data preprocessing pipeline (Seurat, CytoTRACE2, UMAP/t-SNE)
run.R                   # Launches the plumber API server
tumor_small.js          # Bundled subset of tumor data for local use
d3.js                   # D3.js library (local copy)
style.css               # App styles
544_Report_Final.pdf    # Full project report
```

## Authors

Adan Baca, Aidan Linder, Waldo Guzman-Barrientos
