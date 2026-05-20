library(tidyverse)
library(Seurat)
library(SeuratObject)
library(CytoTRACE2)

process_data <- function(data) {
  message("Entering process_data")
  print("Entering process_data")
  #print(data)
  #print(rownames(data))
  print("First 5 rownames:")
  print(head(rownames(data)))
  seurat_object <- CreateSeuratObject(counts = as.matrix(data))
  message("Created Seurat Object")
  print("Created Seurat Object")
  res <- cytotrace2(data, species = "human")
  print("Completed Cytotrace Run")
  message("Completed CytoTRACE2")
  sample = colnames(data)
  sample = sapply(strsplit(sample,"_"), `[`, 1)
  seurat_object@meta.data$sample = sample
  seurat_object <- PercentageFeatureSet(seurat_object,
                                        pattern = "^MT-",
                                        col.name = "percent.mt")
  seurat_object <- subset(x = seurat_object, 
                    subset= (nCount_RNA >= 500) & 
                      (nFeature_RNA >= 250) & 
                      (percent.mt < 5))

# Filter genes, at least expressed in 50 samples
counts <- GetAssayData(object = seurat_object, layer = "counts")
nonzero <- counts > 0
keep_genes <- Matrix::rowSums(nonzero) >= 50
filtered_counts <- counts[keep_genes, ]
seurat_object <- CreateSeuratObject(filtered_counts, meta.data = seurat_object@meta.data)
data.list <- SplitObject(seurat_object, split.by = "sample")
rm(counts,nonzero,keep_genes,filtered_counts)
print("Filtered Seurat Object")
  #Cell Cycle adjustment
  # 1) Score cycles once on the full object
s.genes <- cc.genes$s.genes
g2m.genes <- cc.genes$g2m.genes

# 2) Now split and only run SCTransform per sample
data.list <- SplitObject(seurat_object, split.by = "sample")
for (i in seq_along(data.list)) {
  sseurat_object <- data.list[[i]]
  sseurat_object <- NormalizeData(sseurat_object)
  sseurat_object <- CellCycleScoring(
    object     = sseurat_object,
    s.features = s.genes,
    g2m.features = g2m.genes
)
  sseurat_object <- SCTransform(
    sseurat_object,
    vars.to.regress = c("percent.mt",
                        "S.Score", "G2M.Score",
                        "nFeature_RNA", "nCount_RNA"),
    verbose = FALSE
  )
  data.list[[i]] <- sseurat_object
  gc()
}
  print('Completed Cell Cycle Adjustment')
  rm(sseurat_object, s.genes, g2m.genes)
  #Normalization based on cell cycle score
  features <- SelectIntegrationFeatures(object.list = data.list,
                                        nfeatures = 2000)
  data.list <- PrepSCTIntegration(object.list = data.list,
                                  anchor.features = features)
  data.anchors <- FindIntegrationAnchors(object.list = data.list, 
                                         normalization.method = "SCT",
                                         anchor.features = features)
  rm(data.list,features)
  seurat_object <- IntegrateData(anchorset = data.anchors, normalization.method = "SCT")
  rm(data.anchors)
  print("Completed Data Integration")
  message("Completed Data Integration")
  # Clustering
  seurat_object <- RunPCA(seurat_object,features = VariableFeatures(seurat_object))
  seurat_object <- FindNeighbors(seurat_object, dims = 1:30) #scTransform use 30 PCs
  seurat_object <- FindClusters(seurat_object, resolution = 1.0)
  seurat_object <- RunUMAP(seurat_object, dims = 1:30)
  seurat_object <- RunTSNE(seurat_object, dims = 1:30)
  print("Completed Dimmensionality Reduction")
  #Differentiation added
  seurat_object <- AddMetaData(seurat_object, metadata = res$CytoTRACE2_Relative, col.name = "CytoTRACE2relative")
  seurat_object <- AddMetaData(seurat_object, metadata = res$CytoTRACE2_Score, col.name = "CytoTRACE2abs")
  seurat_object <- AddMetaData(seurat_object, metadata = res$CytoTRACE2_Potency, col.name = "CytoTRACE2pot")

  #Find All Markers
  DefaultAssay(seurat_object) <- "SCT"
  seurat_object_markers_all <- FindAllMarkers(seurat_object, 
                                      assay = "SCT",
                                      recorrect_umi = F,
                                      group.by = seurat_object@meta.data$seurat_clusters,
                                      only.pos = F, 
                                      min.pct = 0.1, 
                                      logfc.threshold = 0.25,
                                      test.use = "wilcox")
  markers_each <- seurat_object_markers_all[seurat_object_markers_all$p_val_adj < 0.05, ]
  clusters <- levels(seurat_object@meta.data$seurat_clusters)
  Idents(seurat_object) <- seurat_object@meta.data$seurat_clusters
  print("Found All Markers")
  #Find Pairwise Markers
  pairwise_markers <- list()
  for (i in 1:(length(clusters) - 1)) {
    for (j in (i + 1):(length(clusters))) {
      cluster1 <- clusters[i]
      cluster2 <- clusters[j]
      markers_pair <- FindMarkers(
        object = seurat_object,
        assay = "SCT",
        recorrect_umi = F,
        ident.1 = cluster1,
        ident.2 = cluster2,
        only.pos = F,
        min.pct = 0.1,
        logfc.threshold = 0.25,
        test.use = "wilcox"
      )
      markers_pair <- markers_pair[markers_pair$p_val_adj < 0.05, ]
      pairwise_markers[[paste0(cluster1, "_vs_", cluster2)]] <- markers_pair
    }
  }
  print("Found Pairwise Markers")
  pairwise_markers_named <- lapply(pairwise_markers, function(df) {
    df <- as.data.frame(df)
    df$gene <- rownames(df)
    return(df)
  })
  markers_pair <- bind_rows(pairwise_markers_named, .id = "comparison")
  reductions_json <- lapply(seurat_object@reductions, function(reduc) {
    emb <- Embeddings(reduc)  # cells x dims
    list(
      key = Key(reduc),
      dims = ncol(emb),
      cells = rownames(emb),
      embeddings = unname(split(emb, row(emb))) # list of numeric vectors per cell
    )
  })
  meta_df <- so@meta.data %>%
    rownames_to_column("cell")

  # Return a **compact** object (omit counts to keep size manageable)
  result <- list(
    seurat_object = list(
      meta = meta_df,
      reductions = reductions_json
    ),
    markers_each = markers_each,
    markers_pair = markers_pair
  )
  message("Sending Data Back...")
  return(result)
}
