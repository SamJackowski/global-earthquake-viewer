# Global Earthquake Viewer  

An interactive, real-time earthquake visualization tool that displays seismic activity from around the world. This application uses live data from the USGS Earthquake API and renders it on a dynamic map built with p5.js.  

View Site Here: https://samjackowski.github.io/global-earthquake-viewer/  

## Features  
###  Live Earthquake Data   
Fetches up-to-date earthquake information directly from the USGS API.  
Time-Based Filtering  
View earthquakes from:  
Past Hour, Past Day, Past Week, Past Month  
### Significant Earthquake Filter  
Option to display only major/significant seismic events.  
### Interactive Map  
Zoom and pan across the globe  
Hover over markers to view details such as magnitude, depth, location, and time  
### Tectonic Plate Boundaries  
Toggle overlay to show or hide tectonic plate lines.  
### Auto-Updating Data  
Data refreshes periodically to keep the visualization current.  
### Tech Stack  
p5.js (Rendering and interaction)  
JavaScript  
USGS Earthquake API  
GeoJSON data format  

## Data Source
All earthquake data is provided by the U.S. Geological Survey (USGS):
https://earthquake.usgs.gov/

## API Endpoints Used  
### Past Hour:  
https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson  
### Past Day:  
https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson  
### Past Week:  
https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson  
### Past Month:  
https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson  

Significant Earthquakes:

https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson

## Future Improvements  
Heatmap visualization of earthquake density  
Historical playback of earthquake activity  
Improved mobile support  
Additional filtering options (magnitude, depth)  
