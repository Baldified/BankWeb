console.log(document.cookie);

$(document).ready(function () {
    if (!verifyToken()) {
        window.location.href = "login.html";
        return;
    }

    var Lusername = document.querySelector("#usernameLabel");
    Lusername.innerHTML = getUsername();
    loadAccounts();
});

function verifyToken() {
    var uid = getUserID();
    var username = getUsername();

    if (uid === "" || username === "") {
        return false;
    }

    var uidRegex = /^\d{4}$/;
    var usernameRegex = /^[a-zA-Z0-9]{3,40}$/;

    return uidRegex.test(uid) && usernameRegex.test(username);
}

function getUserID() {
    var cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("user_id="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
}

function getUsername() {
    var cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("username="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
}

function getBankAccounts(data) {
    var container = document.querySelector("#container");

    for (let i = 0; i < data.bank_accounts.length; i++) {
        var type = data.bank_accounts[i].account_type;
        var id = data.bank_accounts[i].bank_account_id;
        var currency = data.bank_accounts[i].currency;
        var balance = getBalance(id);

        var account = document.createElement("div")
        account.setAttribute("id", "bankAccounts")
        var accountInfo = document.createElement("p")
        var accountCurrency = document.createElement("label")

        accountInfo.innerHTML = type + " Account<br>" + id;
        accountCurrency.innerHTML = "$" + balance.toFixed(2) + " (" + currency + ")";
        account.appendChild(accountInfo);
        account.appendChild(accountCurrency);
        container.appendChild(account);
    }
}

function loadAccounts() {
    var path = "data/profile_" + getUserID() + ".json";

    const xhttp = new XMLHttpRequest();
    xhttp.open("GET", path, true);

    xhttp.onload = function () {
        if (this.status == 200) {
            try {
                var data = JSON.parse(xhttp.responseText);
                var container = document.querySelector("#container");

                var uid = getUserID();
                var username = getUsername();

                if (data.user_id == uid && data.username == username) {
                    getBankAccounts(data);
                }
                else {
                    var label = document.createElement("label");
                    label.setAttribute("style", "red");
                    label.innerHTML = "error: no accounts found"
                    container.appendChild(label)
                }
            }
            catch (error) {
                console.error("Unable to find accounts:", error);
            }
        }
        else {
            console.error("Failed request:", xhttp.status);
        }
    }

    xhttp.send();
}

function getBalance(bankid) {
    var path = "data/transactions_" + bankid + ".json";
    var balance = 0.00;

    const xhttp = new XMLHttpRequest();
    xhttp.open("GET", path, false);
    xhttp.send();

    if (xhttp.status == 200) {
        var data = JSON.parse(xhttp.responseText);
        var saved = sessionStorage.getItem("account_" + getUserID() + "_" + bankid);

        if (saved)
            data = JSON.parse(saved);
        if (data.user_id == getUserID() && data.bank_account_id == bankid) {
            transacts = data.transactions;

            balance = Number(data.opening_balance);
            for (let i = 0; i < transacts.length; i++) {
                if (transacts[i].transaction_type == "deposit")
                    balance += transacts[i].amount;
                if (transacts[i].transaction_type == "withdrawal")
                    balance -= transacts[i].amount;
            }
        }
    }
    else {
        console.error("Failed request:", xhttp.status);
    }

    return balance;
}

$(document).on("click", "#bankAccounts p", function () {
    var accounttype = this.textContent.split(' ')[0];
    var bankid = this.lastChild.textContent.trim();
    document.cookie = "account_type=" + encodeURIComponent(accounttype) + "; path=/";
    document.cookie = "bank_account_id=" + encodeURIComponent(bankid) + "; path=/";
    window.location.href = "accountdetails.html";
});