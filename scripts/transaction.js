
var from = document.querySelector("#from");
var to = document.querySelector("#to");
var amount = document.querySelector("#amount");
var message = document.querySelector("#message");
var form = document.querySelector("#transferForm");

var accounts = [];
var token = getCookie("user_id");
document.querySelector("#usernameLabel").textContent = getCookie("username") || "";

function getCookie(name) {
    var cookies = document.cookie.split("; ");

    for (var cookie of cookies) {
        var parts = cookie.split("=");

        if (parts[0] === name)
            return decodeURIComponent(parts[1]);
    }

    return null;
}

function loadJSON(path) {
    return new Promise(function (resolve, reject) {
        var xhr = new XMLHttpRequest();

        xhr.open("GET", path);

        xhr.onload = function () {
            if (xhr.status === 200) {
                try {
                    resolve(JSON.parse(xhr.responseText));
                } catch (error) {
                    reject(error);
                }
            } else {
                reject("Unable to load " + path);
            }
        };

        xhr.onerror = function () {
            reject("Connection error");
        };

        xhr.send();
    });
}

async function loadAccounts() {
    try {
        var profile = await loadJSON(
            "data/profile_" + token + ".json"
        );

        if (String(profile.user_id) !== token ||
            profile.account_status !== "active") {
            window.location.href = "login.html";
            return;
        }

        for (var account of profile.bank_accounts) {
            var id = account.bank_account_id;

            var data = await loadJSON(
                "data/transactions_" + id + ".json"
            );

            if (String(data.user_id) !== token ||
                String(data.bank_account_id) !== String(id)) {
                throw new Error("Invalid account");
            }

            var saved = sessionStorage.getItem(
                "account_" + token + "_" + id
            );

            if (saved)
                data = JSON.parse(saved);

            data.account_type = account.account_type;

            accounts.push(data);

            var name = id + " - " + account.account_type;

            from.add(new Option(name, id));
            to.add(new Option(name, id));
        }

        var params = new URLSearchParams(
            window.location.search
        );

        if (params.has("from"))
            from.value = params.get("from");

    } catch (error) {
        showError("Unable to load accounts.");
        console.log(error);
    }
}

function calculateBalance(account) {
    var balance = Math.round(
        account.opening_balance * 100
    );

    for (var transaction of account.transactions) {
        var cents = Math.round(
            transaction.amount * 100
        );

        if (transaction.transaction_type === "deposit")
            balance += cents;

        else if (transaction.transaction_type === "withdrawal")
            balance -= cents;
    }

    return balance / 100;
}

function showError(text) {
    message.textContent = text;
    message.className = "red";
}

function transferMoney() {
    message.textContent = "";

    var transferAmount = Number(amount.value);

    if (from.value === "" || to.value === "") {
        showError("Please select both accounts.");
        return;
    }

    if (from.value === to.value) {
        showError("Please select different accounts.");
        return;
    }

    if (!Number.isFinite(transferAmount) ||
        transferAmount <= 0) {
        showError("Invalid transfer amount.");
        return;
    }

    transferAmount = Math.round(transferAmount * 100) / 100;

    if (transferAmount <= 0) {
        showError("Invalid transfer amount.");
        return;
    }

    var fromAccount = accounts.find(
        account => String(account.bank_account_id) === from.value
    );

    var toAccount = accounts.find(
        account => String(account.bank_account_id) === to.value
    );

    if (!fromAccount || !toAccount) {
        showError("Invalid account.");
        return;
    }

    if (fromAccount.currency !== toAccount.currency) {
        showError("Account currencies must match.");
        return;
    }

    if (transferAmount > calculateBalance(fromAccount)) {
        showError("Insufficient funds.");
        return;
    }

    var code = Math.floor(1000 + Math.random() * 9000);

    var date = new Date().toISOString().split("T")[0];

    var transactionID = "TXN" + Date.now();

    fromAccount.transactions.push({
        transaction_id: transactionID + "W",
        transaction_date: date,
        transaction_type: "withdrawal",
        description: "Transfer to account " + to.value,
        amount: transferAmount,
        currency: fromAccount.currency
    });

    toAccount.transactions.push({
        transaction_id: transactionID + "D",
        transaction_date: date,
        transaction_type: "deposit",
        description: "Transfer from account " + from.value,
        amount: transferAmount,
        currency: toAccount.currency
    });

    sessionStorage.setItem(
        "account_" + token + "_" + from.value,
        JSON.stringify(fromAccount)
    );

    sessionStorage.setItem(
        "account_" + token + "_" + to.value,
        JSON.stringify(toAccount)
    );

    var confirmation = {
        from: {
            id: fromAccount.bank_account_id,
            type: fromAccount.account_type,
            balance: calculateBalance(fromAccount)
        },
        to: {
            id: toAccount.bank_account_id,
            type: toAccount.account_type,
            balance: calculateBalance(toAccount)
        },
        amount: transferAmount,
        currency: fromAccount.currency,
        code: code
    };

    sessionStorage.setItem(
        "confirmation_" + token,
        JSON.stringify(confirmation)
    );

    window.location.href = "transferConfirm.html";
}

form.addEventListener("submit", function (event) {
    event.preventDefault();
    transferMoney();
});

if (!token) {
    window.location.href = "login.html";
} else {
    loadAccounts();
}
