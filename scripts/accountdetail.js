console.log(document.cookie);

$(document).ready(function() {
    if(!verifyToken()) {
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

function getPassword() {
    var cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("password="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
}