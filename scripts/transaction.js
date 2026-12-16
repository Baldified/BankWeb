$(function () {
    var $from = $("#from");
    var $to = $("#to");
    var $amount = $("#amount");
    var $message = $("#message");
    var $form = $("#transferForm");

    var accounts = [];
    var token = getCookie("user_id");
    $("#usernameLabel").text(getCookie("username") || "");

    function getCookie(name) {
        var cookies = document.cookie.split("; ");

        for (var cookie of cookies) {
            var parts = cookie.split("=");

            if (parts[0] === name)
                return decodeURIComponent(parts[1]);
        }

        return null;
    }

    async function loadAccounts() {
        try {
            var profile = await $.getJSON("data/profile_" + token + ".json");

            if (String(profile.user_id) !== token ||
                profile.account_status !== "active") {
                window.location.href = "login.html";
                return;
            }

            for (var account of profile.bank_accounts) {
                var id = account.bank_account_id;

                var data = await $.getJSON("data/transactions_" + id + ".json");

                if (String(data.user_id) !== token ||
                    String(data.bank_account_id) !== String(id)) {
                    throw new Error("Invalid account");
                }

                var saved = sessionStorage.getItem("account_" + token + "_" + id);

                if (saved)
                    data = JSON.parse(saved);

                data.account_type = account.account_type;

                accounts.push(data);

                var name = id + " - " + account.account_type;

                $("<option>").val(id).text(name).appendTo("#from, #to");
            }

            var params = new URLSearchParams(window.location.search);

            if (params.has("from"))
                $from.val(params.get("from"));

        } catch (error) {
            showError("Unable to load accounts.");
            console.log(error);
        }
    }

    function calculateBalance(account) {
        var balance = Math.round(account.opening_balance * 100);

        for (var transaction of account.transactions) {
            var cents = Math.round(transaction.amount * 100);

            if (transaction.transaction_type === "deposit")
                balance += cents;

            else if (transaction.transaction_type === "withdrawal")
                balance -= cents;
        }

        return balance / 100;
    }

    function showError(text) {
        $message.text(text).addClass("red");
    }

    function transferMoney() {
        $message.text("");

        var transferAmount = Number($amount.val());

        if ($from.val() === "" || $to.val() === "") {
            showError("Please select both accounts.");
            return;
        }

        if ($from.val() === $to.val()) {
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
            account => String(account.bank_account_id) === $from.val()
        );

        var toAccount = accounts.find(
            account => String(account.bank_account_id) === $to.val()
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
            description: "Transfer to account " + $to.val(),
            amount: transferAmount,
            currency: fromAccount.currency
        });

        toAccount.transactions.push({
            transaction_id: transactionID + "D",
            transaction_date: date,
            transaction_type: "deposit",
            description: "Transfer from account " + $from.val(),
            amount: transferAmount,
            currency: toAccount.currency
        });

        sessionStorage.setItem("account_" + token + "_" + $from.val(), JSON.stringify(fromAccount));

        sessionStorage.setItem("account_" + token + "_" + $to.val(), JSON.stringify(toAccount));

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

        sessionStorage.setItem("confirmation_" + token, JSON.stringify(confirmation));

        window.location.href = "transferConfirm.html";
    }

    $form.on("submit", function (event) {
        event.preventDefault();
        transferMoney();
    });

    if (!token) {
        window.location.href = "login.html";
    } else {
        loadAccounts();
    }
});
