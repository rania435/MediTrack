const form = document.getElementById("medForm");
const medicineList = document.getElementById("medicineList");

const totalMed = document.getElementById("totalMed");
const todayDose = document.getElementById("todayDose");

const clearBtn = document.getElementById("clearBtn");

/* =========================
   LOCAL STORAGE
========================= */

let medicines = JSON.parse(localStorage.getItem("medicines")) || [];

/* =========================
   DISPLAY
========================= */

function displayMedicines() {

    medicineList.innerHTML = "";

    medicines.forEach((med, index) => {

        const card = document.createElement("div");

        card.classList.add("medicine-card");

        card.innerHTML = `
        
            <div class="medicine-info">

                <h3>${med.name}</h3>

                <p><strong>Dosage :</strong> ${med.dosage}</p>

                <p><strong>Heure :</strong> ${med.time}</p>

                <p><strong>Type :</strong> ${med.type}</p>

            </div>

            <button class="delete-btn">
                Supprimer
            </button>
        `;

        const deleteBtn = card.querySelector(".delete-btn");

        deleteBtn.addEventListener("click", () => {

            medicines.splice(index, 1);

            localStorage.setItem(
                "medicines",
                JSON.stringify(medicines)
            );

            displayMedicines();
        });

        medicineList.appendChild(card);
    });

    totalMed.textContent = medicines.length;
    todayDose.textContent = medicines.length;
}

/* =========================
   ADD MEDICINE
========================= */

form.addEventListener("submit", (e) => {

    e.preventDefault();

    const medicine = {

        name: document.getElementById("name").value,

        dosage: document.getElementById("dosage").value,

        time: document.getElementById("time").value,

        type: document.getElementById("type").value
    };

    medicines.push(medicine);

    localStorage.setItem(
        "medicines",
        JSON.stringify(medicines)
    );

    displayMedicines();

    form.reset();
});

/* =========================
   DELETE ALL
========================= */

clearBtn.addEventListener("click", () => {

    medicines = [];

    localStorage.removeItem("medicines");

    displayMedicines();
});

/* =========================
   AJAX FETCH API
========================= */

const searchBtn = document.getElementById("searchBtn");

const apiResult = document.getElementById("apiResult");

searchBtn.addEventListener("click", async () => {

    const medicineName =
        document.getElementById("searchMedicine")
        .value
        .trim();

    if(medicineName === ""){

        apiResult.innerHTML =
            "<p>Veuillez saisir un médicament.</p>";

        return;
    }

    try{

        apiResult.innerHTML =
            "<p>Chargement...</p>";

        // OPENFDA API
        const response = await fetch(
            `https://api.fda.gov/drug/label.json?search=openfda.brand_name:"${encodeURIComponent(medicineName)}"&limit=1`
        );

        // Vérification erreur HTTP
        if(!response.ok){
            throw new Error("Erreur API");
        }

        const data = await response.json();

        console.log(data);

        if(data.results && data.results.length > 0){

            const med = data.results[0];

            apiResult.innerHTML = `
            
                <div class="medicine-card">

                    <h3>${medicineName}</h3>

                    <p>
                        <strong>Fabricant :</strong><br>
                        ${
                            med.openfda?.manufacturer_name?.[0]
                            || "Non disponible"
                        }
                    </p>

                    <br>

                    <p>
                        <strong>Substance :</strong><br>
                        ${
                            med.openfda?.substance_name?.[0]
                            || "Non disponible"
                        }
                    </p>

                    <br>

                    <p>
                        <strong>Usage :</strong><br>
                        ${
                            med.indications_and_usage?.[0]
                            || "Non disponible"
                        }
                    </p>

                </div>
            `;

        }else{

            apiResult.innerHTML =
                "<p>Aucun résultat trouvé.</p>";
        }

    }catch(error){

        console.log(error);

        apiResult.innerHTML = `
            <p>
                Médicament non trouvé ou erreur API.
            </p>
        `;
    }
});

/* =========================
   INITIAL LOAD
========================= */

displayMedicines();