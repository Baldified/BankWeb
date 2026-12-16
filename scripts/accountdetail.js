console.log(document.cookie);
var allTransactions = [];
var openingBalance = 0;

$(document).ready(function () {
    if (!verifyToken()) {
        window.location.href = "login.html";
        return;
    }

    var Lusername = document.querySelector("#usernameLabel");
    Lusername.innerHTML = getUsername();
    loadBankAccount();
    loadTransactions();

    document.querySelector("#filterButton").addEventListener("click", function () {
        var startDate = document.querySelector("#startDateInput").value;
        var endDate = document.querySelector("#endDateInput").value;

        if (startDate && endDate && startDate > endDate) {
            alert("Start date cannot be later than end date.");
            return;
        }
        displayTransactions();
    });

    document.querySelector("#clearFilterButton").addEventListener("click", function () {
        document.querySelector("#startDateInput").value = "";
        document.querySelector("#endDateInput").value = "";

        displayTransactions();
    });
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
    var balance = calculateBalance(data);

    var account = document.createElement("div");
    account.setAttribute("id", "bankAccount");
    var accountInfo = document.createElement("p");
    var accountCurrency = document.createElement("label");

    accountInfo.innerHTML = type + " Account<br>" + id;
    accountCurrency.innerHTML = "$" + balance.toFixed(2) + " (" + currency + ")";

    account.appendChild(accountInfo);
    account.appendChild(accountCurrency);
    container.appendChild(account);
}

function calculateBalance(data) {
    var transactions = data.transactions;
    var balance = Number(data.opening_balance);

    for (let i = 0; i < transactions.length; i++) {
        if (transactions[i].transaction_type == "deposit")
            balance += Number(transactions[i].amount);

        if (transactions[i].transaction_type == "withdrawal")
            balance -= Number(transactions[i].amount);
    }

    return balance;
}

function loadBankAccount() {
    var path = "data/transactions_" + getBankID() + ".json";

    const xhttp = new XMLHttpRequest();
    xhttp.open("GET", path, true);

    xhttp.onload = function () {
        if (this.status == 200) {
            try {
                var data = JSON.parse(xhttp.responseText);
                var saved = sessionStorage.getItem("account_" + getUserID() + "_" + getBankID());

                if (saved)
                    data = JSON.parse(saved);
                var container = document.querySelector("#container");

                if (data.user_id == getUserID() && data.bank_account_id == getBankID()) {
                    getBankAccount(data);
                    currentBal = Number(data.opening_balance);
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

    xhttp.onload = function () {
        if (this.status == 200) {
            try {
                var data = JSON.parse(xhttp.responseText);

                if (data.user_id == getUserID() &&
                    data.bank_account_id == getBankID()) {
                    allTransactions = data.transactions;

                    openingBalance = Number(data.opening_balance);

                    displayTransactions();
                }
                else {
                    console.error("Invalid account information");
                }
            }
            catch (error) {
                console.error("Unable to find transactions:", error);
            }
        }
        else
            console.error("Failed request:", xhttp.status);
    };

    xhttp.send();
}

function displayTransactions() {
    var tableBody = document.querySelector("tbody");
    tableBody.innerHTML = "";
    var balance = 0;
    balance = Number(openingBalance);
    var transactionsWithBalance = [];

    for (let i = 0; i < allTransactions.length; i++) {
        if (allTransactions[i].transaction_type == "deposit")
            balance += Number(allTransactions[i].amount);
        if (allTransactions[i].transaction_type == "withdrawal")
            balance -= Number(allTransactions[i].amount);

        transactionsWithBalance.push({
            transaction: allTransactions[i],
            balance: balance
        });
    }

    var startDate = document.querySelector("#startDateInput").value;
    var endDate = document.querySelector("#endDateInput").value;
    var filteredTransactions = transactionsWithBalance;

    if (startDate || endDate) {
        filteredTransactions = transactionsWithBalance.filter(function (item) {
            var date = item.transaction.transaction_date;
            return (!startDate || date >= startDate) && (!endDate || date <= endDate);
        });

    }
    else
        filteredTransactions = transactionsWithBalance.slice(-20);

    filteredTransactions.reverse();

    for (let i = 0; i < filteredTransactions.length; i++) {

        tableBody.appendChild(
            generateRow(filteredTransactions[i].transaction, filteredTransactions[i].balance)
        );
    }

    if (filteredTransactions.length == 0) {
        var row = document.createElement("tr");
        var cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No transactions found for this date range.";

        row.appendChild(cell);
        tableBody.appendChild(row);
    }
}

function generateRow(data, balance) {
    var row = document.createElement("tr");

    row.setAttribute("id", data.transaction_id);

    var date = document.createElement("td");
    var type = document.createElement("td");
    var description = document.createElement("td");
    var amount = document.createElement("td");
    var bal = document.createElement("td");

    date.textContent = data.transaction_date;
    type.textContent = data.transaction_type;
    description.textContent = data.description;

    amount.textContent = "$" + Number(data.amount).toFixed(2);
    bal.textContent = "$" + balance.toFixed(2);

    row.appendChild(date);
    row.appendChild(type);
    row.appendChild(description);
    row.appendChild(amount);
    row.appendChild(bal);

    return row;
}

function wipeBankID() {
    document.cookie = "account_type=; Max-Age=0; path=/"
    document.cookie = "bank_account_id=; Max-Age=0; path=/"
}