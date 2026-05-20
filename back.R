library(plumber)
library(callr)
library(jsonlite)
source("process.R")

PERSISTENT_JSON_DIR <- normalizePath(file.path(tempdir(), "processed_json"), mustWork = FALSE)
if (!dir.exists(PERSISTENT_JSON_DIR)) dir.create(PERSISTENT_JSON_DIR, recursive = TRUE)

# CORS filter
#* @filter cors
cors <- function(req, res) {
  allowed_origins <- c("http://127.0.0.1:8001", "http://localhost:8001", "null")
  origin <- req$HTTP_ORIGIN
  if (!is.null(origin) && origin %in% allowed_origins) {
    res$setHeader("Access-Control-Allow-Origin", origin)
  }
  res$setHeader("Access-Control-Allow-Credentials", "true")
  res$setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
  res$setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")
  if (req$REQUEST_METHOD == "OPTIONS") {
    res$status <- 200
    return(list())
  }
  plumber::forward()
}

#* @get /
function() list(message = "Hello, Plumber!")

# File upload endpoint (POST /upload)
# We use the multi parser here so that FormData uploads are handled,
# and also csv parser so raw CSV bodies work.
#* @post /upload
#* @parser multi
#* @parser csv
#* @param f:file
function(file) {
  #tryCatch({
    if (is.null(file)) {
      stop("No file provided!")
    }

    # --- Detect the input format ---
    if (!is.null(file$datapath)) {
      # Multipart/form-data upload: file$datapath is the temp file
      message("Reading CSV from multipart upload path: ", file$datapath)
      df <- readr::read_csv(file$datapath, show_col_types = FALSE)
    } else if (is.data.frame(file)) {
      # @parser csv already gave us a data.frame
      message("Using data frame from @parser csv")
      df <- file
    } else if (is.list(file) && is.data.frame(file[[1]])) {
      # Some plumber versions wrap CSV df in a list
      message("Unwrapping data frame from list element")
      df <- as.data.frame(file[[1]])
    } else {
      stop("Unsupported file format from parser")
    }

    # Set rownames and drop first column
    rownames(df) <- df[[1]]
    df <- df[, -1, drop = FALSE]
    print("about to enter process")
    res <- process_data(df)
    # Process in a separate R session
#    json_path <- callr::r(
 # func = function(d, outdir) {
  #  source("process.R")
   # res <- process_data(d)
    #out <- file.path(outdir, paste0("processed_", as.integer(Sys.time()), ".json"))
    #con <- file(out, "w")
    #jsonlite::stream_out(res, con, auto_unbox = TRUE)
    #close(con)
    #out
  #},
  #args = list(d = df, outdir = PERSISTENT_JSON_DIR),
  #show = TRUE
 #)


    list(
      message = "File processed successfully.",
      path    = json_path,
      summary = list(
        rows = nrow(df),
        columns = ncol(df),
        column_names = names(df)
      )
    )
  #}, error = function(e) {
   # message = paste("Error processing CSV:", e$message)
    #)
  #})
}


#* @get /download
#* @param path
#* @serializer contentType list(type="application/json; charset=utf-8")
function(path, res) {
  tryCatch({
    if (is.null(path) || !nzchar(path)) {
      res$status <- 400
      return(charToRaw('{"error":"missing path parameter"}'))
    }
    if (!file.exists(path)) {
      res$status <- 404
      return(charToRaw('{"error":"file not found"}'))
    }

    # Return the already-serialized JSON file as raw bytes (fast, zero-copy)
    con <- file(path, "rb")
    on.exit(close(con), add = TRUE)
    readBin(con, what = "raw", n = file.info(path)$size)
  }, error = function(e) {
    res$status <- 500
    # Always raw bytes, never a list
    charToRaw(
      jsonlite::toJSON(
        list(error = paste("download failure:", conditionMessage(e))),
        auto_unbox = TRUE
      )
    )
  })
}


