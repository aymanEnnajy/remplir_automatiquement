// ==UserScript==
// @name         JSONBin Integration: Fill & Send + Auto Submit
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  Envoie des données depuis fakenamegenerator vers JSONBin, puis remplit et soumet automatiquement le formulaire sur feliluke.com
// @author       Toi
// @match        https://feliluke.com/partner-with-us/*
// @match        https://www.fakenamegenerator.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const JSONBIN_URL = "https://api.jsonbin.io/v3/b/69369c78ae596e708f8b0754";
    const JSONBIN_KEY = "$2a$10$RQ66chJpG0hyrboh.TM3zOIU/ALvWV8E/IBi6QwZCDMTqd83X0vAO";

    // --- Script pour feliluke.com ---
    if (window.location.hostname.includes("feliluke.com")) {
        let titleP = document.querySelector('p.wcusage-register-form-title');
        if (!titleP) return;

        let btn = document.createElement('button');
        btn.textContent = "Remplir et soumettre automatiquement";
        btn.style.cssText = `
            margin-right: 10px;
            padding: 6px 12px;
            background-color: #007bff;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
        `;
        titleP.parentNode.insertBefore(btn, titleP);

        btn.addEventListener('click', () => {
            fetch(`${JSONBIN_URL}/latest`, {
                headers: { "X-Master-Key": JSONBIN_KEY }
            })
            .then(res => res.json())
            .then(json => {
                const data = json.record;
                console.log("📥 Données récupérées :", data);

                let inputFirstname = document.querySelector('#wcu-input-first-name');
                let inputLastname  = document.querySelector('#wcu-input-last-name');
                let inputPhone     = document.querySelector('#wcu-input-custom-1');
                let inputEmail     = document.querySelector('#wcu-input-email');
                let inppassword    = document.querySelector('#wcu-input-password');
                let why            = document.querySelector('#wcu-input-referrer');

                if(inputFirstname) inputFirstname.value = data.firstName || "";
                if(inputLastname) inputLastname.value = data.lastName || "";
                if(inputPhone) inputPhone.value = data.phone || "";
                if(inputEmail) inputEmail.value = data.email || "";

                // Génération d'un mot de passe aléatoire
                if(inppassword) {
                    const randomPassword = Math.random().toString(36).slice(-10);
                    inppassword.value = randomPassword;
                    console.log("💡 Mot de passe généré :", randomPassword);
                }

                // Remplissage du champ referrer
                if(why) why.value = "from facebook";

                // Soumission automatique du formulaire
 // Sélectionner le bouton submit et la checkbox
const submitBtn = document.querySelector('input[type="submit"]');
const checkBox = document.querySelector('input[type="checkbox"]'); // remplace par l'ID si tu en as un

if (submitBtn && checkBox) {
    // Cocher la checkbox si elle n'est pas déjà cochée
    if (!checkBox.checked) {
        checkBox.checked = true;
    }

    // Cliquer sur le bouton submit après 2,5 secondes
    setTimeout(function() {
        submitBtn.click();
    }, 2500);
}


                alert("✅ Formulaire rempli et soumis automatiquement !");
            })
            .catch(err => {
                console.error(err);
                alert("❌ Impossible de récupérer les informations !");
            });
        });
    }

    // --- Script pour fakenamegenerator.com ---
    if (window.location.hostname.includes("fakenamegenerator.com")) {
        let container = document.querySelector('div#nameSetApps div.content');
        if (!container) return;

        let btn = document.createElement('button');
        btn.textContent = "Envoyer vers JSONBin et aller vers feliluke";
        btn.style.cssText = `
            margin-top: 10px;
            padding: 8px 16px;
            background-color: red;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
        `;
        container.appendChild(btn);

        btn.addEventListener('click', () => {
            let h3 = document.querySelector('div.content div.address h3');
            let text = h3?.textContent.trim() || "";
            let words = text.split(" ");
            let firstName = words.shift() || "";
            let lastName = words.join(" ") || "";

            let phoneDD = null;
            document.querySelectorAll('dl.dl-horizontal dt').forEach(dt => {
                if (dt.textContent.trim() === "Phone") phoneDD = dt.nextElementSibling;
            });

            let emailDD = null;
            document.querySelectorAll('dl.dl-horizontal dt').forEach(dt => {
                if (dt.textContent.trim() === "Email Address") emailDD = dt.nextElementSibling;
            });

            let email = "";
            if(emailDD){
                email = Array.from(emailDD.childNodes)
                            .filter(n => n.nodeType===Node.TEXT_NODE)
                            .map(n => n.textContent.trim())
                            .join(" ");
            }

            let data = {
                firstName:firstName,
                lastName:lastName,
                phone:phoneDD?.textContent.trim() || "",
                email: email
            };

            fetch(JSONBIN_URL, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "X-Master-Key": JSONBIN_KEY
                },
                body: JSON.stringify(data)
            })
            .then(res => res.json())
            .then(res => {
                alert("✅ Les informations ont été envoyées vers JSONBin !");
                // Redirection vers feliluke après click sur OK
                window.location.href = "https://feliluke.com/partner-with-us/";
            })
            .catch(err => alert("❌ Erreur lors de l'envoi !"));
        });
    }

})();
