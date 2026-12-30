
// Variables globales
let httpRequest;
let persons = [];
let lignes = 0;
let total_points = 0;
let currentEditingRow = null; // Pour suivre la ligne en cours d'édition

// ==================== INITIALISATION ====================

window.onload = function() {
    console.log(" Application Gestion Persons initialisée");
    getPersons();
    setupFormEvents();
};

function setupFormEvents() {
    document.getElementById('form_nom').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') doNewData();
    });
    document.getElementById('form_prenom').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') doNewData();
    });
    document.getElementById('form_points').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') doNewData();
    });
}

// ==================== FONCTIONS AJAX ====================

function getPersons() {
    console.log(" Requête AJAX GET vers /api/persons");
    
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = handleGetPersonsResponse;
    httpRequest.send();
}

function handleGetPersonsResponse() {
    if (httpRequest.readyState === XMLHttpRequest.DONE) {
        if (httpRequest.status === 200) {
            console.log(" Données reçues avec succès");
            const personsData = JSON.parse(httpRequest.responseText);
            updateTableWithData(personsData);
        } else {
            console.error(" Erreur lors de la récupération des données:", httpRequest.status);
            alert("Erreur lors de la récupération des données. Code: " + httpRequest.status);
        }
    }
}

function deletePerson(id) {
    console.log(` Suppression de la personne ID: ${id}`);
    
    const xhr = new XMLHttpRequest();
    xhr.open('DELETE', `/api/persons/${id}`);
    xhr.send();
}

// ==================== GESTION DE L'INTERFACE ====================

function updateTableWithData(personsData) {
    console.log(` Mise à jour du tableau avec ${personsData.length} personnes`);
    
    lignes = 0;
    total_points = 0;
    persons = personsData;
    
    const tbody = document.querySelector('#persons-table tbody');
    tbody.innerHTML = '';
    
    personsData.forEach(person => {
        addPersonToTable(person);
    });
    
    updateSummary();
}

function addPersonToTable(person) {
    lignes++;
    total_points += parseFloat(person.points) || 0;
    
    const tbody = document.querySelector('#persons-table tbody');
    const row = document.createElement('tr');
    row.className = 'person-row';
    row.dataset.id = person.id;
    
    // Colonne N° (ID)
    const tdId = document.createElement('td');
    tdId.className = 'col-id';
    tdId.textContent = person.id;
    
    // Colonne Nom
    const tdNom = document.createElement('td');
    tdNom.className = 'col-nom';
    tdNom.textContent = person.nom;
    
    // Colonne Prénom
    const tdPrenom = document.createElement('td');
    tdPrenom.className = 'col-prenom';
    tdPrenom.textContent = person.prenom;
    
    // Colonne Points
    const tdPoints = document.createElement('td');
    tdPoints.className = 'col-points';
    tdPoints.textContent = person.points;
    
    // Colonne Select (checkbox)
    const tdSelect = document.createElement('td');
    tdSelect.className = 'col-select';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'select-checkbox';
    tdSelect.appendChild(checkbox);
    
    // Colonne Edit
    const tdActions = document.createElement('td');
    tdActions.className = 'col-actions';
    const editButton = document.createElement('button');
    editButton.className = 'edit-btn';
    editButton.textContent = 'Edit';
    editButton.onclick = function() {
        editRow(person.id);
    };
    tdActions.appendChild(editButton);
    
    // Assembler la ligne
    row.appendChild(tdId);
    row.appendChild(tdNom);
    row.appendChild(tdPrenom);
    row.appendChild(tdPoints);
    row.appendChild(tdSelect);
    row.appendChild(tdActions);
    
    tbody.appendChild(row);
}

function updateSummary() {
    const summaryElement = document.getElementById('summary-text');
    summaryElement.textContent = `${lignes} ligne(s) - Total point(s): ${total_points}`;
}


function doNewData() {
    console.log(" Tentative d'ajout d'une nouvelle personne");
    
    const nom = document.getElementById('form_nom').value.trim();
    const prenom = document.getElementById('form_prenom').value.trim();
    const points = document.getElementById('form_points').value.trim();
    
    if (!nom || !prenom || !points) {
        alert(" Veuillez remplir tous les champs !");
        return;
    }
    
    if (isNaN(points) || points < 0) {
        alert(" Les points doivent être un nombre positif !");
        return;
    }
    
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/persons');
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === XMLHttpRequest.DONE) {
            if (xhr.status === 201) {
                const response = JSON.parse(xhr.responseText);
                const newId = response[0].id;
                
                console.log(` Personne ajoutée avec ID: ${newId}`);
                
                const newPerson = {
                    id: newId,
                    nom: nom,
                    prenom: prenom,
                    points: points
                };
                
                persons.push(newPerson);
                addPersonToTable(newPerson);
                updateSummary();
                
                document.getElementById('form_nom').value = '';
                document.getElementById('form_prenom').value = '';
                document.getElementById('form_points').value = '';
                document.getElementById('form_nom').focus();
                
            } else {
                console.error(' Erreur lors de l\'ajout:', xhr.status);
                alert('Erreur lors de l\'ajout de la personne');
            }
        }
    };
    
    const data = `valNom=${encodeURIComponent(nom)}&valPrenom=${encodeURIComponent(prenom)}&valPoints=${encodeURIComponent(points)}`;
    xhr.send(data);
}

function editRow(id) {
    console.log(`✏️ Édition de la personne ID: ${id}`);
    
    // Enlever la surbrillance de la ligne précédente
    if (currentEditingRow) {
        currentEditingRow.classList.remove('selected-row');
        const oldArrow = currentEditingRow.querySelector('.arrow-indicator');
        if (oldArrow) {
            oldArrow.remove();
        }
    }
    
    const person = persons.find(p => p.id == id);
    if (!person) {
        alert("Personne non trouvée !");
        return;
    }
    
    // Trouver la ligne dans le tableau et la surligner
    const rows = document.querySelectorAll('#persons-table tbody tr');
    rows.forEach(row => {
        if (row.dataset.id == id) {
            row.classList.add('selected-row');
            currentEditingRow = row;
            
            const editCell = row.querySelector('.col-actions');
            const arrow = document.createElement('div');
            arrow.className = 'arrow-indicator';
            editCell.appendChild(arrow);
        }
    });
    
    // Remplir le formulaire d'édition
    document.getElementById('form_edit_id').value = person.id;
    document.getElementById('form_edit_nom').value = person.nom;
    document.getElementById('form_edit_prenom').value = person.prenom;
    document.getElementById('form_edit_points').value = person.points;
    
    document.getElementById('form_edit_container').style.display = 'block';
    document.getElementById('form_container').style.display = 'none';
}

function annulerEdit() {
    console.log(" Annulation de l'édition");
    
    // Enlever la surbrillance
    if (currentEditingRow) {
        currentEditingRow.classList.remove('selected-row');
        const arrow = currentEditingRow.querySelector('.arrow-indicator');
        if (arrow) {
            arrow.remove();
        }
        currentEditingRow = null;
    }
    
    document.getElementById('form_edit_container').style.display = 'none';
    document.getElementById('form_container').style.display = 'flex';
    
    document.getElementById('form_edit_id').value = '';
    document.getElementById('form_edit_nom').value = '';
    document.getElementById('form_edit_prenom').value = '';
    document.getElementById('form_edit_points').value = '';
}

function doEditData() {
    console.log("💾 Enregistrement des modifications");
    
    const id = document.getElementById('form_edit_id').value;
    const nom = document.getElementById('form_edit_nom').value.trim();
    const prenom = document.getElementById('form_edit_prenom').value.trim();
    const points = document.getElementById('form_edit_points').value.trim();
    
    if (!nom || !prenom || !points) {
        alert(" Veuillez remplir tous les champs !");
        return;
    }
    
    if (isNaN(points) || points < 0) {
        alert(" Les points doivent être un nombre positif !");
        return;
    }
    
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', `/api/persons/${id}`);
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === XMLHttpRequest.DONE) {
            if (xhr.status === 200) {
                console.log(` Personne ID: ${id} mise à jour avec succès`);
                getPersons();
                annulerEdit();
            } else {
                console.error(' Erreur lors de la mise à jour:', xhr.status);
                alert('Erreur lors de la mise à jour de la personne');
            }
        }
    };
    
    const data = `valNom=${encodeURIComponent(nom)}&valPrenom=${encodeURIComponent(prenom)}&valPoints=${encodeURIComponent(points)}`;
    xhr.send(data);
}


function deleteRow() {
    console.log(" Suppression des lignes sélectionnées");
    
    const checkboxes = document.querySelectorAll('.select-checkbox:checked');
    
    if (checkboxes.length === 0) {
        alert(" Veuillez sélectionner au moins une ligne à supprimer !");
        return;
    }
    
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${checkboxes.length} personne(s) ?`)) {
        return;
    }
    
    checkboxes.forEach(checkbox => {
        const row = checkbox.closest('tr');
        const id = row.cells[0].textContent;
        deletePerson(id);
        row.remove();
    });
    
    getPersons();
    alert(` ${checkboxes.length} personne(s) supprimée(s) avec succès !`);
}

function consoleTableau() {
    console.log(" Données actuelles dans le tableau:");
    console.table(persons);
    console.log(` Statistiques: ${lignes} personnes, ${total_points} points total`);
    
    alert(`Données affichées dans la console du navigateur (F12 → Console)\n\n${lignes} ligne(s) - Total points: ${total_points}`);
}

function actualiser() {
    console.log(" Actualisation des données...");
    getPersons();
}