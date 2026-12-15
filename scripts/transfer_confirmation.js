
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

function verifyToken() {
    var xhr = new XMLHttpRequest();

    xhr.open("GET", "data/profile_" + token + ".json");

    xhr.onload = function () {
        if (xhr.status === 200) {
            try {
                var profile = JSON.parse(xhr.responseText);

                if (String(profile.user_id) === token &&
                    profile.account_status === "active") {
                    loadConfirmation();
                } else {
                    window.location.href = "login.html";
                }
            } catch (error) {
                window.location.href = "login.html";
            }
        } else {
            window.location.href = "login.html";
        }
    };

    xhr.onerror = function () {
        window.location.href = "login.html";
    };

    xhr.send();
}

function loadConfirmation() {
    var confirmation = sessionStorage.getItem(
        "confirmation_" + token
    );

    if (!confirmation) {
        window.location.href = "transactions.html";
        return;
    }

    confirmation = JSON.parse(confirmation);

    document.querySelector("#fromNumber").textContent =
        confirmation.from.id;

    document.querySelector("#fromType").textContent =
        confirmation.from.type;

    document.querySelector("#fromBalance").textContent =
        "$" + confirmation.from.balance.toFixed(2);

    document.querySelector("#toNumber").textContent =
        confirmation.to.id;

    document.querySelector("#toType").textContent =
        confirmation.to.type;

    document.querySelector("#toBalance").textContent =
        "$" + confirmation.to.balance.toFixed(2);

    document.querySelector("#transferAmount").textContent =
        "$" + confirmation.amount.toFixed(2);

    document.querySelector("#confirmationCode").textContent =
        confirmation.code;

    var message = document.querySelector("#message");

    message.textContent = "Transfer successful!";
    message.className = "green";
}

if (!token) {
    window.location.href = "login.html";
} else {
    verifyToken();
}
