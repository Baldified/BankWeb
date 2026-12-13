console.log(document.cookie);

$(document).ready(function() {
    if(!verifyToken()) {
        window.location.href = "login.html";
        return;
    }

    var Lusername = document.querySelector("#usernameLabel");
    Lusername.innerHTML = getUsername();
    loadBankAccount();
    loadTransactions();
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

function getBankID() {
    var cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("bank_account_id="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
}

function getAccountType() {
    var cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("account_type="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
}

function getBankAccount(data) {
    var container = document.querySelector("#BankInfo");

    var type = getAccountType();
    var id = data.bank_account_id;
    var currency = data.currency;
    var balance = data.opening_balance;
    
    var account = document.createElement("div")
    account.setAttribute("id", "bankAccount")
    var accountInfo = document.createElement("p")
    var accountCurrency = document.createElement("label")

    accountInfo.innerHTML = type + " Account<br>" + id;
    accountCurrency.innerHTML = "$" + balance + " (" + currency + ")";
    account.appendChild(accountInfo);
    account.appendChild(accountCurrency);
    container.appendChild(account);
}

function loadBankAccount() {
    var path = "data/transactions_" + getBankID() + ".json";

    const xhttp = new XMLHttpRequest();
    xhttp.open("GET", path, true);

    xhttp.onload = function() {
        if(this.status == 200) {
            try {
                var data = JSON.parse(xhttp.responseText);
                var container = document.querySelector("#container");

                if(data.user_id == getUserID() && data.bank_account_id == getBankID()) {
                    getBankAccount(data);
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

function loadTransactions() {
    var path = "data/transactions_" + getBankID() + ".json";

    const xhttp = new XMLHttpRequest();
    xhttp.open("GET", path, true);

    xhttp.onload = function() {
        if(this.status == 200) {
            try {
                var data = JSON.parse(xhttp.responseText);
                var tableBody = document.querySelector("tbody");

                if(data.user_id == getUserID() &&
                   data.bank_account_id == getBankID()) {
                    var transactions = data.transactions.slice(-20).reverse();

                    for(let i = 0; i < transactions.length; i++)
                        tableBody.appendChild(generateRow(transactions[i], i));
                }
                else
                    console.error("Invalid account information");
            }
            catch(error) {
                console.error("Unable to find transactions:", error);
            }
        }
        else
            console.error("Failed request:", xhttp.status);
    };

    xhttp.send();
}

function generateRow(data, index) {
    var row = document.createElement("tr");

    row.setAttribute("id", data.transaction_id);

    var number = document.createElement("td");
    var date = document.createElement("td");
    var type = document.createElement("td");
    var description = document.createElement("td");
    var amount = document.createElement("td");
    var currency = document.createElement("td");

    number.textContent = index + 1;
    date.textContent = data.transaction_date;
    type.textContent = data.transaction_type;
    description.textContent = data.description;
    amount.textContent = '$' + data.amount;
    currency.textContent = data.currency;

    row.appendChild(number);
    row.appendChild(date);
    row.appendChild(type);
    row.appendChild(description);
    row.appendChild(amount);
    row.appendChild(currency);

    return row;
}

function wipeBankID() {
    document.cookie = "account_type=; Max-Age=0; path=/"
    document.cookie = "bank_account_id=; Max-Age=0; path=/"
}