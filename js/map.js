const mapContainer = document.getElementById("sabahMap");


if(mapContainer){


const map = L.map("sabahMap")
.setView(
[5.9804,116.0735],
7
);


L.tileLayer(
"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
{
attribution:"&copy; OpenStreetMap contributors"
}
)
.addTo(map);



fetch("data/destinations.json")

.then(response=>response.json())

.then(data=>{


data.forEach(place=>{


L.marker([
place.latitude,
place.longitude
])

.addTo(map)

.bindPopup(`

<h3>${place.name}</h3>

<img src="${place.image}" data-destination-name="${place.name}" alt="${place.name}" width="150" loading="lazy">

<br>

<a href="details.html?id=${place.id}">
View Details
</a>

`);

});


});


}