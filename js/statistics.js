fetch("data/destinations.json")

.then(response=>response.json())

.then(data=>{


// total tempat

document.getElementById(
"totalPlaces"
).innerHTML = data.length;




// tempat eco score lebih 90

let eco =
data.filter(place =>

place.ecoScore >= 90

);



document.getElementById(
"ecoPlaces"
).innerHTML = eco.length;




// average eco score

let total = 0;


data.forEach(place=>{

total += place.ecoScore;

});



let average =
Math.round(
total / data.length
);



document.getElementById(
"averageEco"
).innerHTML = average;



});