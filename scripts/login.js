var user_id = "";

document.querySelector("#loginForm").addEventListener("submit", function(e) {
    e.preventDefault();
    allValidations();
});

function allValidations() {
    var Iuid = document.querySelector("input#cc");
    var myRegex = /^\d{4}$/;

    if (myRegex.test(Iuid.value)) {
        user_id = Iuid.value;
        validateInfo();
    }
    else {
        userIDValidation(null);
    }
}

function userIDValidation(data) {
    var myRegex = /^\d{4}$/;
    var Iuid = document.querySelector("input#cc");
    var Luid = document.querySelector("#Luid");

    var isMatch = myRegex.test(Iuid.value) &&
                     data !== null &&
                     String(data.user_id) === Iuid.value;

    if(isMatch) {
        Luid.setAttribute("class", "green");
        Luid.innerHTML = "Valid client card<br>";
        Iuid.setAttribute("class", "valid");
        user_id = Iuid.value;
    }
    else {
        Luid.setAttribute("class", "red");
        Luid.innerHTML = "Invalid client card<br>";
        Iuid.setAttribute("class", "invalid");
        user_id = "";
    }
    return isMatch
}

function usernameValidation(data) {
    var myRegex = /^[a-zA-Z0-9]{3,40}$/;
    var Iusername = document.querySelector("input#username");
    var Lusername = document.querySelector("#Lusername");

    var isMatch = myRegex.test(Iusername.value) && data.username === Iusername.value;

    // if(isMatch) {
    //     Lusername.setAttribute("class", "green");
    //     Lusername.innerHTML = "Valid username<br>";
    //     Iusername.setAttribute("class", "valid");
    // }
    // else {
    //     Lusername.setAttribute("class", "red");
    //     Lusername.innerHTML = "Invalid username<br>";
    //     Iusername.setAttribute("class", "invalid");
    // }
    return isMatch;
}

function passwordValidation(data) {
    var myRegex = /^[a-zA-Z0-9]{3,20}$/;
    var Ipassword = document.querySelector("input#password");
    var Lpassword = document.querySelector("#Lpassword");

    var isMatch = myRegex.test(Ipassword.value) && data.password === Ipassword.value;

    // if(isMatch) {
    //     Lpassword.setAttribute("class", "green");
    //     Lpassword.innerHTML = "Valid password<br>";
    //     Ipassword.setAttribute("class", "valid");
    // }
    // else {
    //     Lpassword.setAttribute("class", "red");
    //     Lpassword.innerHTML = "Invalid password<br>";
    //     Ipassword.setAttribute("class", "invalid");
    // }
    return isMatch;
}

function validateInfo() {
    var Linfo = document.querySelector("#Linfo");
    var path = "data/profile_" + user_id + ".json";

    const xhttp = new XMLHttpRequest();
    xhttp.open("GET", path, true);

    xhttp.onload = function() {
        if (this.status == 200) {
            try {
                var data = JSON.parse(xhttp.responseText);

                var validID = userIDValidation(data);
                var validUsername = usernameValidation(data);
                var validPassword = passwordValidation(data);

                if (validID && validUsername && validPassword) {
                    Linfo.setAttribute("class", "green");
                    Linfo.innerHTML = "Login successful";
                    saveUserID();
                    saveUsername();
                    savePassword();
                    
                    window.location.href = "profile.html";
                    console.log(document.cookie)
                }
                else {
                    Linfo.setAttribute("class", "red");
                    Linfo.innerHTML = "Incorrect username or password";
                }
            }
            catch (error) {
                console.error("Invalid JSON:", error);
                Linfo.setAttribute("class", "red");
                Linfo.innerHTML = "Unable to read profile information";
            }
        }
        else {
            console.error("Failed request:", xhttp.status);
            Linfo.setAttribute("class", "red");
            Linfo.innerHTML = "Profile not found";
        }
    };

    xhttp.onerror = function() {
        console.error("AJAX request failed.");
        Linfo.setAttribute("class", "red");
        Linfo.innerHTML = "Unable to connect to server";
    };
    
    xhttp.send();
}

function togglePasswordVisibility(inputId, button) {
    var passwordInput = document.getElementById(inputId);

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        button.innerHTML = "Hide";
    }
    else {
        passwordInput.type = "password";
        button.innerHTML = "Show";
    }
}


// COOKIES
$(document).ready(function() {
    var Iuid = document.querySelector("input#cc");
    var Iusername = document.querySelector("input#username");
    // var Ipassword = document.querySelector("input#password");

    var uid = getUserID();
    var username = getUsername();
    // var password = getPassword();

    if (uid !== "") {
        Iuid.value = uid;
    }

    if (username !== "") {
        Iusername.value = username;
    }

    // if(password !== "") {
    //     Ipassword.value = password;
    // }
});

function saveUserID() {
    var Iuid = document.querySelector("input#cc");

    document.cookie = "user_id=" + encodeURIComponent(Iuid.value) + "; path=/";
    console.log(document.cookie);
}

function getUserID() {
    var cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("user_id="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
}

function saveUsername() {
    var Iusername = document.querySelector("input#username");

    document.cookie = "username=" + encodeURIComponent(Iusername.value) + "; path=/";
    console.log(document.cookie);
}

function getUsername() {
    var cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("username="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
}

function savePassword() {
    var Ipassword = document.querySelector("input#password");

    document.cookie = "password=" + encodeURIComponent(Ipassword.value) + "; path=/";
    console.log(document.cookie);
}

function getPassword() {
    var cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("password="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
}