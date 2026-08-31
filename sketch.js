// instantiate variables

let currentPeriod = 'hour';      //tracks current period
let significantOnly = false; //tracks if significant only is checked
let myMap; //map
let canvas; //canvas 
let mappa = new Mappa('Leaflet');
let dataPoints = []; // to store API data
let quakes = []; // store interactivity data
let currentTip;
let plateData;
let showPlates = false;
let quakeCount = 0;

// create the mappa map centered around America, zoomed in to show all of the US
let options = {
  lat: 39,
  lng: -90,
  zoom: 4,
  style: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

};

// Load in API data from USGS.gov (earthquake data)
function preload() {
  let url = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson';
  dataPoints = loadJSON(url);
  plateData = loadJSON("https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_boundaries.json");


}

//create the canvas, overlay the map, 
function setup() {
  canvas = createCanvas(900, 600);
  myMap = mappa.tileMap(options);
  myMap.overlay(canvas);
  myMap.onChange(drawPoints); //redraw after zoom
  noLoop(); //stops reanimiation loop
  
  //Create buttons to check for timespan and significance
  //click the link below to learn what USGS considers significant! 
  //https://earthquake.usgs.gov/earthquakes/browse/significant.php#sigdef
  let btnSig = createButton("Significant Only");
  btnSig.position(720,190);
  btnSig.mousePressed(() => {
    significantOnly = !significantOnly;
    loadFeed();
  })
  styleButton(btnSig);
  
  let btnToggle = createButton("Plate View");
  btnToggle.position(800,190);
  //On press, swaps mapBase to opposite of what it is
  btnToggle.mousePressed(() => {
    showPlates = !showPlates;
    drawPoints();
});
  styleButton(btnToggle);
  
  // four buttons for time span
  
  //hour
  let btnHour = createButton("Past Hour");
  btnHour.position(720, 130);
  btnHour.mousePressed(() => switchPeriod('hour'));
  styleButton(btnHour);
  
  //day
  let btnDay = createButton("Past Day");
  btnDay.position(800,130 );
  btnDay.mousePressed(() => switchPeriod('day'));
  styleButton(btnDay);
  
  //week
  let btnWeek = createButton("Past Week");
  btnWeek.position(720, 160);
  btnWeek.mousePressed(() => switchPeriod('week'));
  styleButton(btnWeek);
  
  //month
  let btnMonth = createButton("Past Month");
  btnMonth.position(800, 160);
  btnMonth.mousePressed(() => switchPeriod('month'));
  styleButton(btnMonth);
  
// keep buttons in place
  btnHour.style('position', 'absolute');
  btnDay.style('position', 'absolute');
  btnWeek.style('position', 'absolute');
  btnMonth.style('position', 'absolute');
  btnSig.style('position', 'absolute');
  btnToggle.style('position', 'absolute');

//Keep buttons on top despite redrawing the mappa
  btnHour.style('z-index', '1000');
  btnDay.style('z-index', '1000');
  btnWeek.style('z-index', '1000');
  btnMonth.style('z-index', '1000');
  btnSig.style('z-index', '1000');
  btnToggle.style('z-index', '1000');



    

}
//function to switch timespan based on button presses
function switchPeriod(period) {
  currentPeriod = period;
  loadFeed();
}

//function to switch feed based on button presses
function loadFeed(){
  let url;
  
  if (significantOnly) {
    url =`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_${currentPeriod}.geojson`;
  } else {
    url = `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_${currentPeriod}.geojson`;
  }
  
  //load in new data points, reset drawPoints
  loadJSON(url, function(newData) {
  dataPoints = newData;
  drawPoints();
  redraw();
  });
    
}

//function to draw the points on the map and scale them based on magnitude of the quake
function drawPoints() {
  quakes = [];
  //prevents old points from remaining 
  clear(); 
  

// failsafe for if data has not loaded yet
  if (!dataPoints.features) return;
  
  //updates number
  quakeCount = dataPoints.features.length;

  // draws a red translucent point if it exists
  // earthquake points
  fill(244, 90, 8, 185);
  noStroke();

  // Loop and get coordinates and magnitude of each earthquake
  for (let quake of dataPoints.features) {
   let lat = quake.geometry.coordinates[1];
   let lon = quake.geometry.coordinates[0];
   let mag = quake.properties.mag;
   let place = quake.properties.place; // stores info about the quake

    // convert the latitude and longitude to pixel
    const pos = myMap.latLngToPixel(lat, lon);

    // make larger magnitude earthquakes have larger circles
    // maps magnitude to pixel size 3-25
    let size = mag != null ? map(mag, 0, 6, 3, 25) : 3; 
    ellipse(pos.x, pos.y, size, size);
     
    //adds the quake to the info array for hovering
   quakes.push({ x: pos.x, y: pos.y, mag, place, size,  time: quake.properties.time }); 
  }
  
    //Draws plate boundaries if toggled
   if (showPlates && plateData) {
     push();
      // plate boundaries
     stroke(38, 112, 255);
     strokeWeight(2.5);
     noFill();

     for (let feature of plateData.features) { //iterates each line in the JSON
      const coords = feature.geometry.coordinates; //extracts the coords for the current line
      beginShape(); //starts drawing a custom shape
      for (let c of coords) { //loop through the coordinates
        const pos = myMap.latLngToPixel(c[1], c[0]); //convert coords to pixel
        vertex(pos.x, pos.y); //add vertex to shape
      }
      endShape(); //end line and go back and draw another 
    }
       pop();
  }
  

  //draw tooltip if hovering 
  if(currentTip){
    drawTooltip(currentTip);
  }
  //code for side info rectangle 
push();
fill(20, 35, 63);
stroke(49, 93, 157);
strokeWeight(1);
rect(width - 200, 0, 200, height);
pop();
  
  push();
  fill(220, 232, 255);
  textSize(25);
  textAlign(CENTER, TOP);
  text("Earthquake Info", width - 100, 10);

  textSize(18);
  fill(255, 150, 53);
  text(getViewText(), width - 200, 70, 200);

  fill(220, 232, 255);
  text(`Earthquake Count: ${quakeCount}`, width - 200, 240, 200);

  textSize(14);
  text(
    "Use buttons to toggle earthquakes for the past hour, day, week, or month, as well as toggle seeing only significant earthquakes or viewing the tectonic plate fault lines",
    width - 190,
    400,
    180
  );

  fill(147, 197, 253);
  text("Data sourced from USGS", width - 100, 560);
  pop();

  // magnitude legend
// legend
push();
textAlign(CENTER, TOP);

const keyX1 = width - 147;
const keyX2 = width - 102;
const keyX3 = width - 55;

fill(220, 232, 255);
textSize(14);

// Center heading in the sidebar
text("Magnitude Key", width - 100, 300);

textSize(12);
text("2", keyX1, 330);
text("4", keyX2, 330);
text("6+", keyX3, 330);

noStroke();
fill(244, 90, 8, 185);
ellipse(keyX1, 360, 13);
ellipse(keyX2, 360, 18);
ellipse(keyX3, 360, 25);

pop();
}

//Hover helper function to see if a quake is being hovered over
function mouseMoved() {
  currentTip = null; 
  for(let q of quakes){
    let d = dist(mouseX, mouseY, q.x, q.y);
    if(d < q.size/2){
      currentTip = q; 
      break;
    }
  }
  
 
  drawPoints();
}


//function to draw tooltip by calling in info about the quake magnitude and location
function drawTooltip(q){
  
  //checks for time 
  let dateStr = "Unknown";
  if(q.time){
    const date = new Date(q.time);
    dateStr = date.toLocaleString(); // converts to local date and time
  }

 //creates a cyan tooltip box at the mouses location with wrapped
 //text displaying place and magnitude and time
 fill(0, 220, 220);
 stroke(0); 
 rect(mouseX + 10, mouseY - 40, 290, 75, 5);
 noStroke();
 fill(255,0,0);
 textSize(12);
 textAlign(LEFT);
 textWrap(WORD);
text(`Location: ${q.place}\nMagnitude: ${q.mag}\nTime: ${dateStr}`, mouseX + 15, mouseY - 25, 280);
  


}

//Style the buttons t by cyan with red text, rounded corners
function styleButton(btn) {
  btn.size(80, 30);     //height and width
  btn.style('font-size', '12px'); //font size
  btn.style('background-color', 'cyan');  // background color
  btn.style('color', 'red');             // text color
  btn.style('border', '1px solid #000'); //border color
  btn.style('border-radius', '5px');      // round the corners
}

//get the text to display what you are currently looking at
function getViewText(){
  let text = "";
  
  if(significantOnly){
    text += "Significant Earthquakes in the ";
  } else{
    text += "All Earthquakes in the ";
  }
  
  switch(currentPeriod){
    case "hour":
      text += "Past Hour";
      break;
      
    case "day":
      text += "Past Day";
      break;
      
    case "week":
      text += "Past Week";
      break;
      
    case "month":
      text += "Past Month";
      break;
  }
  
  return text;
}