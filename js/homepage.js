let destinations = [];



fetch("data/destinations.json")

.then(response => response.json())

.then(data => {


destinations = data;


// pilih 5 tempat featured

let featured = destinations.filter(place =>

place.id == 1 ||
place.id == 2 ||
place.id == 3 ||
place.id == 4 ||
place.id == 5

);



displayFeatured(featured);


});




function displayFeatured(data){


let container =
document.getElementById(
"featured-container"
);



data.forEach(place => {


container.innerHTML += `


<div class="card"
onclick="openDetails(${place.id})">


<img src="${place.image}" data-destination-name="${place.name}" alt="${place.name}" loading="lazy">


<h3>
${place.name}
</h3>


<p>
📍 ${place.location}
</p>


<p>
🌱 Eco Score:
${place.ecoScore}/100
</p>


</div>


`;


});


}



function openDetails(id){

window.location.href =
"details.html?id=" + id;

}