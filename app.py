from flask import Flask, render_template, request, jsonify, make_response
from flaskext.mysql import MySQL  # Pour la connexion MySQL
import json

# Initialisation de l'application Flask
app = Flask(__name__)

# Configuration de la connexion MySQL
app.config['MYSQL_DATABASE_USER'] = 'root'  
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'  
app.config['MYSQL_DATABASE_DB'] = 'db_persons'  
app.config['MYSQL_DATABASE_HOST'] = 'localhost'  

# Initialisation de l'extension MySQL
mysql = MySQL()
mysql.init_app(app)

# Route principale 
@app.route('/')
def index():
   
    return render_template('index.html')


# 1. Récupérer toutes les personnes 
@app.route('/api/persons', methods=['GET'])
def selectPersons():
 
    try:
        # Établir la connexion à la base de données
        conn = mysql.connect()
        cursor = conn.cursor()
        
        # Exécuter la requête SQL SELECT
        cursor.execute("SELECT id, nom, prenom, points FROM PERSON")
        
        # Récupérer tous les résultats
        data = cursor.fetchall()
        
        row_headers = [column[0] for column in cursor.description]
        
        cursor.close()
        conn.close()
        
        # Structurer les données en format JSON
        json_data = []
        for row in data:
            # Associer chaque nom de colonne avec sa valeur
            json_data.append(dict(zip(row_headers, row)))
        
        return make_response(jsonify(json_data), 200)
        
    except Exception as e:
        # En cas d'erreur, retourner un message d'erreur
        return jsonify({'error': str(e)}), 500

# 2. Ajouter une nouvelle personne 
@app.route('/api/persons', methods=['POST'])
def insertPerson():

    try:
        # Récupérer les données du formulaire envoyé par AJAX
        nom = request.form['valNom']
        prenom = request.form['valPrenom']
        points = request.form['valPoints']
        
        # Établir la connexion à la base de données
        conn = mysql.connect()
        cursor = conn.cursor()
        
        # Récupérer l'ID maximum pour générer un nouvel ID
        cursor.execute("SELECT MAX(id) FROM PERSON")
        max_id_result = cursor.fetchone()
        
        # Gérer le cas où la table est vide
        if max_id_result[0] is None:
            new_id = 1
        else:
            new_id = max_id_result[0] + 1
        
        # Construire et exécuter la requête INSERT
        sql = "INSERT INTO PERSON (id, nom, prenom, points) VALUES (%s, %s, %s, %s)"
        cursor.execute(sql, (new_id, nom, prenom, points))
        
        conn.commit()
        
        cursor.close()
        conn.close()
        
        return make_response(jsonify([{'id': new_id}]), 201)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# 3. Mettre à jour une personne 
@app.route('/api/persons/<int:id>', methods=['PUT'])
def updatePerson(id):
 
    try:
        # Récupérer les nouvelles données
        nom = request.form['valNom']
        prenom = request.form['valPrenom']
        points = request.form['valPoints']
        
        conn = mysql.connect()
        cursor = conn.cursor()
        
        # Construire et exécuter la requête UPDATE
        sql = "UPDATE PERSON SET nom = %s, prenom = %s, points = %s WHERE id = %s"
        cursor.execute(sql, (nom, prenom, points, id))
        
        conn.commit()
        
        cursor.close()
        conn.close()
        
        return make_response("Record updated", 200)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# 4. Supprimer une personne 
@app.route('/api/persons/<int:id>', methods=['DELETE'])
def deletePerson(id):
  
    try:
        # Établir la connexion
        conn = mysql.connect()
        cursor = conn.cursor()
        
        cursor.execute("DELETE FROM PERSON WHERE id = %s", (id,))
        
        conn.commit()
        
        cursor.close()
        conn.close()
        
        return make_response("Record deleted", 204)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Point d'entrée principal
if __name__ == '__main__':
   
    app.run(debug=True, port=5000)