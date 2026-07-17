document
.getElementById("calculateBtn")
.addEventListener("click", calculateCarbon);

function calculateCarbon(){

const transport =
Number(document.getElementById("transport").value);

const distance =
Number(document.getElementById("distance").value);

const people =
Number(document.getElementById("people").value);

const result =
document.getElementById("calculator-result");

if(distance<=0 || people<=0){

result.innerHTML=`

<h2>Invalid Input</h2>

<p>

Please enter a valid distance and number of travellers.

</p>

`;

return;

}

const emission =
((transport*distance)/1000)/people;

let level="";
let colour="";
let advice="";

if(emission<15){

level="Excellent 🌿";

colour="#2e7d32";

advice=
"Your trip has a very low carbon footprint. Keep using sustainable transport.";

}

else if(emission<40){

level="Moderate";

colour="#f9a825";

advice=
"Consider using buses or trains whenever possible.";

}

else{

level="High";

colour="#c62828";

advice=
"Consider reducing flights or car usage and offset your carbon emissions.";

}

result.innerHTML=`

<h2>Carbon Footprint Result</h2>

<h1 style="color:${colour};">

${emission.toFixed(2)} kg CO₂

</h1>

<p>

<strong>Status:</strong>

${level}

</p>

<p>

${advice}

</p>

`;

}