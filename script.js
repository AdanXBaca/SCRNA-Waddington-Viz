// window formatting
let padding = 50;
let width = window.innerWidth;
let height = window.innerHeight;
let d = 8;

// dealing with window resizing
function updateWinSize(){
    width = window.innerWidth;
    height = window.innerHeight;

    // gotta change to fix ALL the canvasses not being set up by main()

    // view 1
    umap_width = width/2;
    umap_height = height * (3/8);


    umap_plot.attr("width",umap_width)
    umap_plot.attr("height",umap_height)
        
    view1xAxis = null;
    view1yAxis = null;

    clusterSelector = d3.select("#buttondiv");
    // clusterSelectorWidth = width/2;
    // clusterSelectorHeight = height/d;

    // view 2    
    pctWidth = width/2;
    pctHeight = height * (3/8);

    pctPlot.attr("width",pctWidth)
    pctPlot.attr("height",pctHeight)



    // view 3
    // oh god this one will probably be ass

    // view 4
    heat_Plot.attr("width",pctWidth)
    heat_Plot.attr("height",pctHeight)

    // buttons are bullshit
    selectorWidth = width / 2;
    selectorHeight = height / d;
    clusterSelectorWidth = width / 2;
    clusterSelectorHeight = height / d;
    // main()
    makeButton1();
    makeView1();
    makeView2();
    makeButton2();
    makeView3();
    setHeatmapColor();
    makeView4();
}

// Set up resize listener
window.addEventListener('resize', updateWinSize);

// Global scales
let colorScaleSeurat = null;
let colorScalePotency = null;

// clustering
let seurat_clusters = null;
let potency_clusters = null;
let tumor_coords = null;
let seurat_min = null;
let seurat_max = null;
let seurat_range = null;
let numClusters = null;
let chosen_reduction = "umap";

//View 1 declarations
let selected_arr = null;
let activeClustering = "seurat";
let minX = Infinity;
let minY = Infinity;
let maxX = -Infinity;
let maxY = -Infinity;
let top_num = 50;

let umap_width = width/2;
let umap_height = height * (3/8);


let umap_plot = d3.select("#div1")
    .append("svg")
    .attr("class", "umap_plot")
    // .attr("width",umap_width)
    // .attr("height",umap_height)
    .append("g")
    .attr("transform", `translate(${padding}, ${padding})`);

let view1xAxis = null;
let view1yAxis = null;

let clusterSelector = d3.select("#buttondiv");
let clusterSelectorWidth = width/2;
let clusterSelectorHeight = height/d;



// View 1 scales
let cxScale = null;
let cyScale =  null;
let radScale = null;



// view 2 declarations
let dataset_used = "p";
let selectorWidth = width/2;
let selectorHeight = height/d;

let top50max = -Infinity;
let top50min = Infinity;
let primaryCluster = 0;

let pctWidth = width/2;
let pctHeight = height * (3/8);

let primary_selector = d3.select("#div3")

let m_e = null;
let m_p = null;
// create a tooltip
var tooltippct = d3.select("#div2")
.append("div")
.style("opacity", 0)
.attr("class", "tooltippct")
.style("background-color", "white")
.style("border", "solid")
.style("border-width", "2px")
.style("border-radius", "5px")
.style("padding", "5px")

// Three function that change the tooltip when user hover / move / leave a cell
// Three function that change the tooltip when user hover / move / leave a cell
// Three function that change the tooltip when user hover / move / leave a cell
const mouseoverpct = function(event,d) {
tooltippct
  .style("opacity", 1)
}
const mousemovepct = function(event,d) {
tooltippct
  .html("comparison:" + " " + d.comparison+ " " + "p_val:"+ " " + d.p_val
    + " " + "avg_log2FC:" + " " + d.avg_log2FC + " " + "pct.1:" + " " + d["pct.1"]
    + " " + "pct.2:" + " " + d["pct.2"] + " " + "p_val_adj:" + " " + d["p_val_adj"]
    + " " + "gene:" + " " + d["gene"]+ " " + "_row" + " " + d["_row"]
  )
  .style("left", (event.x)/2 + "px")
  .style("top", (event.y)/2 + "px")
}
const mouseleavepct = function(event,d) {
tooltippct
  .style("opacity", 0)
}

// View 2 scales

let pyScale = null;
let pxScale = null; 
let pyRad = null;

let pctPlot = d3.select('#div2')
    .append("svg")
    .attr("class", "pct_plot")
    // .attr("width",pctWidth)
    // .attr("height",pctHeight)
    .append("g")
    .attr("transform", `translate(${padding}, ${padding})`);


// View 3 declarations

let surface_x_coords = null;
let surface_y_coords = null;
let surface_z_coords = null;
let surface_plot_data = null;
let labelGrid = null;

let surfacePlot = d3.select("#div4");



// View 4 declarations
let heatmap_x_domain = null;
let heatmap_y_domain = null;
let heatmap_data = null;




  // create a tooltip
  var tooltip = d3.select("#div5")
    .append("div")
    .style("opacity", 0)
    .attr("class", "tooltip")
    .style("background-color", "white")
    .style("border", "solid")
    .style("border-width", "2px")
    .style("border-radius", "5px")
    .style("padding", "5px")

  // Three function that change the tooltip when user hover / move / leave a cell
// Three function that change the tooltip when user hover / move / leave a cell
// Three function that change the tooltip when user hover / move / leave a cell
const mouseover = function(event,d) {
    tooltip
      .style("opacity", 1)
    d3.select(this)
      .style("stroke", "black")
      .style("opacity", 1)
  }
  const mousemove = function(event,d) {
    tooltip
      .html("The gene in this cell is: " + d.gene + " and it's average log2FC is: " + d.avg_log2FC)
      .style("left", (event.x)/2 + "px")
      .style("top", (event.y)/2 + "px")
  }
  const mouseleave = function(event,d) {
    tooltip
      .style("opacity", 0)
    d3.select(this)
      .style("stroke", "none")
      .style("opacity", 0.8)
  }

// View 4 scales
let heatmap_x_scale = null; 
let heatmap_y_scale = null;
let heatmap_color_scale = d3.scaleSequential(d3.interpolateRdBu)
    //.interpolator(d3.interpolateRdBu);
let layout = null;
let knownPoints = null;

let heat_Plot = d3.select('#div5')
    .append("svg")
    .attr("class", "heat_plot")
    // .attr("width",pctWidth)
    // .attr("height",pctHeight)
    .append("g")
    //.attr("transform", `translate(${padding}, ${padding})`);

function callMeAfterAxes(){
    tumor_coords = data.reductions[chosen_reduction]["embeddings"];

    minX = Infinity;
    minY = Infinity;
    maxX = -Infinity;
    maxY = -Infinity;

    for (let i = 0; i < tumor_coords.length; i++){
        if (tumor_coords[i][0] < minX){
            minX = tumor_coords[i][0];
        }
        if (tumor_coords[i][0] > maxX){
            maxX = tumor_coords[i][0];
        }
        if (tumor_coords[i][1] < minY){
            minY = tumor_coords[i][1];
        }
        if (tumor_coords[i][1] > maxY){
            maxY = tumor_coords[i][1];
        }
    }

    makeView1()
    makeView3()
}

function initialize_cluster_stuff() {
    for(let i = 0; i < markers_e.length; i++){
        markers_e[i]["pot_index"] = i;
    }


    m_e = markers_e.sort((a,b) => d3.ascending(a["p_val_adj_exp"], b["p_val_adj_exp"]));
    m_p = markers_p.sort((a,b) => d3.ascending(a["p_val_adj_exp"], b["p_val_adj_exp"]));

    tumor_coords = data.reductions[chosen_reduction]["embeddings"];
    seurat_clusters = new Set();
    potency_clusters = new Set();

    for (let i = 0; i < data["meta_data"].length; i++){
        seurat_clusters.add(data["meta_data"][i]["seurat_clusters"]);
        potency_clusters.add(data["meta_data"][i]["CytoTRACE2pot"]);
    }

    seurat_min = Math.min(...seurat_clusters);
    seurat_max = Math.max(...seurat_clusters);
    seurat_range = [];
    selected_arr = [];
    for (let i = seurat_min; i < seurat_max+1; i++){
        seurat_range.push(i);
        selected_arr.push(0);
    }

    console.log(selected_arr);

    numClusters = seurat_range.length;

    minX = Infinity;
    minY = Infinity;
    maxX = -Infinity;
    maxY = -Infinity;

    for (let i = 0; i < tumor_coords.length; i++){
        if (tumor_coords[i][0] < minX){
            minX = tumor_coords[i][0];
        }
        if (tumor_coords[i][0] > maxX){
            maxX = tumor_coords[i][0];
        }
        if (tumor_coords[i][1] < minY){
            minY = tumor_coords[i][1];
        }
        if (tumor_coords[i][1] > maxY){
            maxY = tumor_coords[i][1];
        }
    }

    colorScaleSeurat = d3.scaleOrdinal()
        .domain(seurat_range)
        .range(["plum", "gold", "lime", "magenta", "steelblue", "tomato", "bisque", "seagreen", "saddlebrown", "powderblue"]);

    colorScalePotency = d3.scaleLinear()
        .domain(["Differentiated", "Unipotent", "Oligopotent", "Multipotent", "Pluripotent", "Totipotent"])
        .range(["lime", 'magenta'])
}


function changeAxes(){
    if (chosen_reduction == "tsne"){
        tumor_coords = data.reductions["umap"]["embeddings"];
        chosen_reduction = "umap";
        callMeAfterAxes();
    } else {
        tumor_coords = data.reductions["tsne"]["embeddings"];
        chosen_reduction = "tsne";
        callMeAfterAxes();
    }
}

function makeView1(){

    // scaling x coordinates (SAT scores)
    cxScale = d3.scaleLinear()
    .domain([minX, maxX])
    .range([0, umap_width - 2*padding]);

    // scaling y coordinates (ACT scores)
    cyScale = d3.scaleLinear()
    .domain([minY,maxY])
    .range([umap_height-2*padding,0]);

    // scaling radii (GPA)
    radScale = d3.scaleLinear()
    .domain([0,4])
    .range([0,7]);

    umap_plot.selectAll("circle")
        .remove();

    let selectedCount = 0
        for (let i = 0; i < selected_arr.length; i++){
           if (selected_arr[i] === 1){
            selectedCount++;
           }
        }
        
    umap_plot.selectAll("circle")
        .data(tumor_coords)
        .enter()
        .append("circle")
        .attr("cx", d => cxScale(d[0]))
        .attr("cy", d => cyScale(d[1]))
        .attr("r", d => 3)
        .attr("fill", (d,i) => colorPicker(i))
        .attr("stroke", "black")
        .attr("stroke-width", 1)
        .attr("opacity", (d,i) => {
            const cluster = Number(data.meta_data[i]["seurat_clusters"]);
            if (selected_arr[cluster] === 1 || selectedCount == 0) {
                return 1;
            } else {
                return 0.1;
            }
        });;


    // creating and formatting axes
    view1xAxis = d3.axisBottom(cxScale).ticks(5);

    
    umap_plot.selectAll("text")
        .remove();

    umap_plot.selectAll("g")
        .remove();

    umap_plot.append("g")
        .attr("transform", `translate(0, ${umap_height-2*padding})`)
        .call(view1xAxis);

    view1yAxis = d3.axisLeft(cyScale).ticks(5);
    umap_plot.append("g")
        .call(view1yAxis);


    umap_plot.append("text")
        .attr("x", (umap_width - 2*padding) / 2)
        .attr("y", umap_height -2 * padding + 40)
        .style("text-anchor", "middle")
        .text(chosen_reduction + "1")
        .on("click", changeAxes);

    umap_plot.append("text")
        .attr("x", -(umap_height - 2*padding) / 2)
        .attr("y", -40)
        .attr("transform", "rotate(-90)")
        .style("text-anchor", "middle")
        .text(chosen_reduction + "2")
        .on("click", changeAxes);
}

function highlightCluster(event, index){
    if (selected_arr[index] == 0){
        selected_arr[index] = 1;
    } else {
        selected_arr[index] = 0;
    }
    //console.log(selected_arr)
    let selectedCount = 0
    for (let i = 0; i < selected_arr.length; i++){
       if (selected_arr[i] === 1){
        selectedCount++;
       }
    }
    //console.log(selectedCount)
    primary_selector.selectAll(".textbox").remove();
    /*
    let selected = selected_arr[index] === 1 && selectedCount === 1;
    for (let i = 0; i < selected_arr.length; i++){
        if (selected){
            selected_arr[i] = 1;
        } else {
            selected_arr[i] = 0;
        }
    }
    */


    umap_plot.selectAll("circle")
        .transition()
        .duration(300)
        .attr("opacity", (d,i) => {
            const cluster = Number(data.meta_data[i]["seurat_clusters"]);
            if (selected_arr[cluster] === 1 || selectedCount == 0) {
                return 1;
            } else {
                return 0.1;
            }
        });
    updatePctScatter();
    updateView3Colors();
    makeView4();
    makeButton1();
    makeButton2();
}

function updatePctScatter(){       
    getTop50();
    pyRad = d3.scaleLinear()
        .domain([(top50min), (top50max)])
        .range([5, 10]);

    let selectedCount = 0
    for (let i = 0; i < selected_arr.length; i++){
       if (selected_arr[i] === 1){
        selectedCount++;
       }
    }

    // this is section for scatter plot of percentages
    if(selected_arr[primaryCluster] == 0 && selectedCount > 0){
        pctPlot.selectAll("circle")
            .remove();
        top50max = -Infinity;
        top50min = Infinity;
        return;
    }
    // once here, we may assume that primary is within the selected clusters
    
    if (selectedCount == 1){
    //console.log("checking if e called");
    pctPlot.selectAll("circle")
        .remove();
    pctPlot.selectAll("circle")
        .data(getTop50())
        .enter()
        .append("circle")
        .attr("cx", d => pxScale(d["pct.1"]))
        .attr("cy", d => pyScale(d["pct.2"]))
        .attr("r", d => pyRad(d["avg_log2FC"]))
        /*
        .attr("r", d => {
            console.log(d["avg_log2FC"]);
            console.log(pyRad(Math.abs(d["avg_log2FC"])));
            return pyRad(Math.abs(d["avg_log2FC"]));
        })
            */
        .attr("fill", (d,i) => singleColorPicker(d))
        .attr("stroke", (d,i) => singleColorPicker(d))
        .attr("stroke-width", 3)
        .on("mouseover", mouseoverpct)
        .on("mousemove", mousemovepct)
        .on("mouseleave", mouseleavepct)
        // .on("click", onClickClusters)
        .exit().remove();
    } else {
        // must modify to match primary
    console.log("checking if p called");
    pctPlot.selectAll("circle")
        .remove();
    pctPlot.selectAll("circle")
        .data(getTop50())
        .enter()
        .append("circle")
        .attr("cx", d => get_x(d))
        .attr("cy", d => get_y(d))
        .attr("r", d => pyRad(d["avg_log2FC"]))
        /*
        .attr("r", d => {
            console.log(d["avg_log2FC"]);
            console.log(pyRad(Math.abs(d["avg_log2FC"])));
            return pyRad(Math.abs(d["avg_log2FC"]));
        })
            */
        .attr("fill", d => get_comparison_color(d))
        .attr("stroke", d => get_stroke(d))
        .attr("stroke-width", 3)
        .on("mouseover", mouseoverpct)
        .on("mousemove", mousemovepct)
        .on("mouseleave", mouseleavepct)
        // .on("click", onClickClusters)
        .exit().remove();
    }
}

function singleColorPicker(label){
    // this doesn't work on both cases rn, unsure what best fix is
    if (activeClustering == "seurat"){
        return colorScaleSeurat(Number(label["cluster"]));
    } else {
        return colorScalePotency(label);
    }
}

function get_x(d){
    // return the x value associated with the primary
    if(Number(d["comparison"].split("_vs_")[0]) == primaryCluster){
        return pxScale(d["pct.1"])
    } else {
        return pxScale(d["pct.2"])
    }
}

function get_y(d){
    // return the y value associated with the secondary
    if(Number(d["comparison"].split("_vs_")[0]) != primaryCluster){
        return pyScale(d["pct.1"])
    } else {
        return pyScale(d["pct.2"])
    }
}

function get_comparison_color(d){
    // return the x value associated with the primary
    if (activeClustering == "seurat") {
        if(Number(d["comparison"].split("_vs_")[0]) != primaryCluster){
            return colorScaleSeurat(Number(d["comparison"].split("_vs_")[0]))
        } else {
            return colorScaleSeurat(Number(d["comparison"].split("_vs_")[1]))
        }

    } else {
        if(Number(d["comparison"].split("_vs_")[0]) != primaryCluster){
            return colorScalePotency(Number(d["comparison"].split("_vs_")[0]))
        } else {
            return colorScalePotency(Number(d["comparison"].split("_vs_")[1]))
        }
    }
}

function get_stroke(d){
    if(d["avg_log2FC"] > 0){
        return "red"
    } else {
        return "blue"
    }
}




function makeView2(){
    getTop50()
    pyRad = d3.scaleLinear()
        .domain([(top50min), (top50max)])
        .range([5, 10]);
    console.log(top50min, top50max);

    pctPlot.selectAll("rect").remove();
    pctPlot.append("rect")
    .attr("x", (pctWidth - 2*padding) / 2 + 35)
    .attr("y", pctHeight -2 * padding + 20)
    .attr("width", 50)
    .attr("height", 25)
    .attr("fill", d=>buttonColorPicker(primaryCluster));

    pxScale = d3.scaleLinear()
        .domain([0,1])
        .range([0, pctWidth - 2*padding]);

    pyScale = d3.scaleLinear()
        .domain([0,1])
        .range([pctHeight-2*padding,0]);

    pyRad = d3.scaleLinear()
    .domain([(top50min), (top50max)])
    .range([5, 10]);

    pxAxis = d3.axisBottom(pxScale).ticks(5);    
    pyAxis = d3.axisLeft(pyScale).ticks(5);

    // remove previous axes
    pctPlot.selectAll(".x-axis").remove();
    pctPlot.selectAll(".y-axis").remove();

    // append updated axes with class for future removal
    pctPlot.append("g")
        .attr("class", "x-axis")
        .attr("transform", `translate(0, ${pctHeight - 2*padding})`)
        .call(pxAxis);

    pctPlot.append("g")
        .attr("class", "y-axis")
        .call(pyAxis);


        
    pctPlot.selectAll(".x-percentage-label")
        .data([null])
        .join("text")
          .attr("class", "x-percentage-label")
          .attr("x", (pctWidth - 2*padding) / 2)
          .attr("y", pctHeight -2 * padding + 40)
          .style("text-anchor", "middle")
          .text("Percentage");
      
    pctPlot.selectAll(".y-percentage-label")
        .data([null])
        .join("text")
          .attr("class", "y-percentage-label")
          .attr("x", -(pctHeight - 2*padding) / 2)
          .attr("y", -40)
          .attr("transform", "rotate(-90)")
          .style("text-anchor", "middle")
          .text("Percentage");
      

    updatePctScatter()

}


// View 3 functions

function updateView3Colors() {
    const knownPoints = data.meta_data.map((d, i) => ({
      x: tumor_coords[i][0],
      y: tumor_coords[i][1],
      z: +d.CytoTRACE2abs,
      label: +d.seurat_clusters
    }));

    const clusters = Array.from(new Set(knownPoints.map(p => p.label))).sort((a, b) => a - b);
    const n = clusters.length;
    
    const newDiscreteScale = clusters.flatMap((id, i) => {
        const c = colorNameToRgba(colorScaleSeurat(id), id);  // Your function already handles alpha based on selected_arr!
        const start = i / (n - 1);
        const end   = i === n - 1 ? 1 : (i + 1) / (n - 1);
        return [
          [ start, c ],
          [ end,   c ]
        ];
    });

    // Now update ONLY the colorscale
    Plotly.restyle('div4', {
        'colorscale': [newDiscreteScale]
    });
}


function colorNameToRgba(colorName, id) {
    const fakeDiv = document.createElement('div');
    fakeDiv.style.color = colorName;
    document.body.appendChild(fakeDiv);

    const computedColor = getComputedStyle(fakeDiv).color;
    document.body.removeChild(fakeDiv);

    let alpha = 0
    let selectedCount = 0

    for (let i = 0; i < selected_arr.length; i++){
       if (selected_arr[i] === 1){
        selectedCount++;
       }
    }

    if (selected_arr[id] == 1 || selectedCount == 0){
        alpha = 1
    } else {
        alpha = 0.25
    }
    const rgb = computedColor.match(/\d+/g).map(Number);
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}


function makeView3() {
    // 1) Build knownPoints with numeric z & label
    const knownPoints = data.meta_data.map((d, i) => ({
      x: tumor_coords[i][0],
      y: tumor_coords[i][1],
      z: +d.CytoTRACE2abs,
      label: +d.seurat_clusters
    }));
  
    // 2) Helpers for distance and k‑NN
    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const getKNN   = (pt, k) =>
      knownPoints
        .map(p => ({ ...p, dist: distance(pt, p) }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, k);
  
    // 3) Interpolation + classification (using nearest neighbor here)
    const estimateZ     = (x, y, k = 3) => {
      const nbrs = getKNN({ x, y }, k);
      return nbrs.reduce((sum, p) => sum + p.z, 0) / nbrs.length;
    };
    const classifyLabel = (x, y, k = 3) =>
      getKNN({ x, y }, k)[0].label;
  
    // 4) Generate a regular grid in x/y
    const gridSize = 30;
    const minXVal = minX;
    const maxXVal =  maxX;
    const minYVal = minY;
    const maxYval = maxY;
    const xstep = (maxXVal - minXVal) / (gridSize - 1);
    const ystep = (maxYval - minYVal) / (gridSize - 1);

    const xVals = Array.from({ length: gridSize }, (_, i) => minXVal + i * xstep);
    const yVals = Array.from({ length: gridSize }, (_, i) => minYVal + i * ystep);
    const zVals = [], labelGrid = [];
  
    for (let i = 0; i < gridSize; i++) {
      const zRow = [], lblRow = [];
      for (let j = 0; j < gridSize; j++) {
        const x = xVals[j], y = yVals[i];
        zRow.push(estimateZ(x, y, 3));
        lblRow.push(classifyLabel(x, y, 3));
      }
      zVals.push(zRow);
      labelGrid.push(lblRow);
    }
  
    // 5) Build a discrete colorscale for your clusters
    const clusters = Array.from(new Set(knownPoints.map(p => p.label))).sort((a, b) => a - b);
    const n = clusters.length;
    const discreteScale = clusters.flatMap((id, i) => {
        // instead of this rgba
        const c = colorNameToRgba(colorScaleSeurat(id), id);
        // compute start/end fractions in [0,1]
        const start = i / (n - 1);
        const end   = i === n - 1 ? 1 : (i + 1) / (n - 1);
        return [
          [ start, c ],
          [ end,   c ]
        ];
      });
  
    // 6) Assemble Plotly data + layout with explicit cmin/cmax
    const surface_plot_data = [{
      x:            xVals,
      y:            yVals,
      z:            zVals,
      surfacecolor: labelGrid,
      colorscale:   discreteScale,
      cmin:         0,
      cmax:         n - 1,
      cauto:        false,
      showscale:    false,
      type:         'surface'
    }];
  
    const layout = {
      title:    'Surface plot test',
      autosize: true,
      width:    pctWidth,
      height:   pctHeight,
      margin:   { l: 0, r: 0, t: 30, b: 0 },
      scene: {
        aspectmode: 'auto',
        xaxis: {
            title: { text: chosen_reduction + "1" },
            autorange: 'reversed'
          },
          yaxis: {
            title: { text: chosen_reduction + "2" },
            autorange: 'reversed'
          },
          zaxis: {
            title: { text: 'CytoTRACE' }
          }
      }
    };
  
    Plotly.newPlot('div4', surface_plot_data, layout, { responsive: true });
  }
  


// View 4 functions
function makeView4(){
    heat_Plot.selectAll("*").remove();


    heatmap_x_domain = []
    // x_domain
    // might need to flip internally to match data structure of smaller_vs_larger when indexing data
    for(let i = 0; i < numClusters; i++){
        if(primaryCluster <= i){
            heatmap_x_domain.push(primaryCluster + "_vs_" + i)
        } else {
            heatmap_x_domain.push(i + "_vs_" + primaryCluster)
        }        
    }
    heatmap_y_domain = []
    stuff = getTop50()
    if(stuff.length == 0){
        return
    }
    for(let i = 0; i < stuff.length; i++){
        heatmap_y_domain.push(stuff[i]["gene"])
    }

    heatmap_x_scale = d3.scaleBand()
        .domain(heatmap_x_domain)
        .range([0, pctWidth - padding])
        .padding(0.05);

    heat_Plot.append("g")
        .style("font-size", 9)
        .attr("transform", `translate(0, ${pctHeight - padding})`)
        .call(d3.axisBottom(heatmap_x_scale).tickSize(0))
        .select(".domain").remove()    

    heatmap_y_scale = d3.scaleBand()
        .domain(heatmap_y_domain)
        .range([pctHeight - padding, 0])
        .padding(0.05)
    
    // collect all comparisons using genes in heat_y_domain
    heatmap_data = []
    let min_log2 = Infinity;
    let max_log2 = -Infinity;
    for(let i = 0; i < m_p.length; i++){
        if(heatmap_y_domain.includes(m_p[i]["gene"]) && heatmap_x_domain.includes(m_p[i]["comparison"])){
            heatmap_data.push(m_p[i])
        }
    }


      // add the squares
      heat_Plot.selectAll()
      .data(heatmap_data)
      .join("rect")
        .attr("x", function(d) { return heatmap_x_scale(d.comparison) })
        .attr("y", function(d) { return heatmap_y_scale(d.gene) })
        .attr("rx", 4)
        .attr("ry", 4)
        .attr("width", heatmap_x_scale.bandwidth() )
        .attr("height", heatmap_y_scale.bandwidth() )
        .style("fill", function(d) { return heatmap_color_scale(d.avg_log2FC)} )
        .style("stroke-width", 4)
        .style("stroke", "none")
        .style("opacity", 1)
      .on("mouseover", mouseover)
      .on("mousemove", mousemove)
      .on("mouseleave", mouseleave)
}



function getTop50() {
    ans = []
    let selectedCount = 0
    for (let i = 0; i < selected_arr.length; i++){
       if (selected_arr[i] === 1){
        selectedCount++;
       }
    }

    if (selectedCount === 0){
        console.log('case 1');
        dataset_used = "p";
        //console.log(m_p.slice(0, 50));
        //top50min = m_p[0]["avg_log2FC"]
        //top50max = m_p[49]["avg_log2FC"]
        //return m_p.slice(0, 50);
        for (let i = 0; i < m_p.length; i++){
            let clusters = m_p[i]["comparison"].split("_vs_");
            if (primaryCluster == clusters[0] || primaryCluster == clusters[1]){
                ans.push(m_p[i]);
                if(m_p[i]["avg_log2FC"] < top50min){
                    top50min = m_p[i]["avg_log2FC"]
                }
                if(m_p[i]["avg_log2FC"] > top50max){
                    top50max = m_p[i]["avg_log2FC"];
                }
            }
            if (ans.length == top_num){
                //top50max = (Math.max(ans));
                //top50min = (Math.min(ans));
                return ans;
            }
        }
    } else if (selectedCount === 1) {
        top50min = Infinity;
        top50max = -Infinity;
        console.log('case 2');
        let clusterIndex = 0;
        dataset_used = "e";
        for (let i = 0; i < selected_arr.length; i++){
            if (selected_arr[i] === 1){
             clusterIndex = i;
            }
        }

        for (let i = 0; i < m_e.length; i++){
            if (m_e[i]["cluster"] == clusterIndex && clusterIndex == primaryCluster){
                ans.push(m_e[i]);
                if(m_e[i]["avg_log2FC"] < top50min){
                    top50min = m_e[i]["avg_log2FC"]
                }
                if(m_e[i]["avg_log2FC"] > top50max){
                    top50max = m_e[i]["avg_log2FC"];
                }
            }

            if (ans.length == top_num){
                //top50max = Math.max(ans);
                //top50min = Math.min(ans);
                return ans;
            }
        }
        //top50max = Math.max(ans);
        //top50min = (Math.min(ans));
        return ans;
    } else {
        top50min = Infinity;
        top50max = -Infinity;
        console.log('case 3');
        dataset_used = "p";
        for (let i = 0; i < m_p.length; i++){
            let clusters = m_p[i]["comparison"].split("_vs_");
            if (selected_arr[Number(clusters[0])] == 1 && selected_arr[Number(clusters[1])] == 1 && 
                (primaryCluster == clusters[0] || primaryCluster == clusters[1])){
                ans.push(m_p[i]);
                if(m_p[i]["avg_log2FC"] < top50min){
                    top50min = m_p[i]["avg_log2FC"]
                }
                if(m_p[i]["avg_log2FC"] > top50max){
                    top50max = m_p[i]["avg_log2FC"];
                }
            }
            if (ans.length == top_num){
                //top50max = (Math.max(ans));
                //top50min = (Math.min(ans));
                return ans;
            }
        }

        //top50max = (Math.max(ans));
        //top50min =(Math.min(ans));
        return ans;
    }
}

function onClickClusters(event, dot){
    console.log(dot);
    let selectedCount = 0
    for (let i = 0; i < selected_arr.length; i++){
       if (selected_arr[i] === 1){
        selectedCount++;
       }
    }
    let text_box = ""
    for (let [k, v] of Object.entries(dot)){
        text_box += (k + ": " + v + "\n");
    }



}


function onClickPrimary(event, dot){
    top50max = -Infinity;
    top50min = Infinity;
    primaryCluster = dot;
    //console.log(primaryCluster)
    //pctPlot.selectAll("rect").remove();
    pctPlot.append("rect")
        .attr("x", (pctWidth - 2*padding) / 2 + 35)
        .attr("y", pctHeight -2 * padding + 20)
        .attr("width", 50)
        .attr("height", 25)
        .attr("fill", d=>buttonColorPicker(primaryCluster));
    updatePctScatter()
    makeView4()
}



function colorPicker(i){
    if (activeClustering == "seurat"){
        return colorScaleSeurat(Number(data.meta_data[i]["seurat_clusters"]));
    } else {
        return colorScalePotency(data.meta_data[i]["CytoTRACE2pot"]);
    }
}


function buttonColorPicker(label){
    if (activeClustering == "seurat"){
        return colorScaleSeurat(Number(label));
    } else {
        return colorScalePotency(label);
    }
}


function makeButton1(){
    let selectedCount = selected_arr.filter(x => x === 1).length;


    primary_selector
      .selectAll("button")
      .data(seurat_range, d => d)
      .join(
        enter => enter.append("button")
                    //   .attr("class", "full-button")
                      .style("background-color", d => buttonColorPicker(d))
                      .text(d => "Cluster " + d)
                      .on("click", onClickPrimary),
        update => update, // keep existing
        exit => exit.remove()
      )
      .attr("opacity", (d,i) => {
          const cluster = Number(data.meta_data[i]["seurat_clusters"]);
          if (selected_arr[cluster] === 1 || selectedCount === 0) {
              return 1;
          } else {
              return 0.1;
          }
      });
}

function makeButton2(){
    let buttonGroup = clusterSelector.select(".button-group");
    if (buttonGroup.empty()){
        buttonGroup = clusterSelector.append("div")
            .attr("class", "button-group");
    }



    buttonGroup
      .selectAll("button")
      .data(seurat_range, d => d)
      .join(
        enter => enter.append("button")
                    //   .attr("class", "full-button")
                      .style("background-color", d => buttonColorPicker(d))
                      .text(d => "Cluster " + d)
                      .on("click", highlightCluster),
        update => update,
        exit => exit.remove()
      );
}


function setHeatmapColor(){
        // collect all comparisons using genes in heat_y_domain
        heatmap_data = []
        let min_log2 = Infinity;
        let max_log2 = -Infinity;
        for(let i = 0; i < m_p.length; i++){
                if(m_p[i]["avg_log2FC"] < min_log2){
                    min_log2 = m_p[i]["avg_log2FC"];
                }
                if(m_p[i]["avg_log2FC"] > max_log2){
                    max_log2 = m_p[i]["avg_log2FC"];
                }
        }
        heatmap_color_scale.domain([max_log2, min_log2]);
}

function main(){
    initialize_cluster_stuff();
    makeButton1();
    makeView1();
    makeView2();
    makeButton2();
    makeView3();
    setHeatmapColor();
    makeView4();
}

main();