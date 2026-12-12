var message = document.querySelector("#message");

function allValidations() {
    message.innerHTML = "";
    var uidValid = userIDValidation();
    var usernameValid = usernameValidation();
    var passwordValid = passwordValidation();

    if (uidValid && usernameValid && passwordValid) 
        message.setAttribute("class", "valid");
    else 
        message.setAttribute("class", "invalid");
}

function userIDValidation() {
    var myRegex = /^\d{4}$/;
    var uid = document.querySelector("input#cc");

    var isMatch = myRegex.test(uid.value);
    if(isMatch) {
        message.innerHTML = "Valid client card<br>";
        uid.setAttribute("class", "valid");
    }
    else {
        message.innerHTML = "Invalid client card<br>";
        uid.setAttribute("class", "invalid");
    }
    return isMatch;
}

function usernameValidation() {
    var myRegex = /^[a-zA-Z0-9]{3,40}$/;
    var username = document.querySelector("input#username");

    var isMatch = myRegex.test(username.value);
    if(isMatch) {
        message.innerHTML += "Valid username<br>";
        username.setAttribute("class", "valid");
    }
    else {
        message.innerHTML += "Invalid username<br>";
        username.setAttribute("class", "invalid");
    }
    return isMatch;
}

function passwordValidation() {
    var myRegex = /[0-9]{3,10}/;
    var password = document.querySelector("input#password");

    var isMatch = myRegex.test(password.value);
    if(isMatch) {
        message.innerHTML += "Valid password";
        password.setAttribute("class", "valid");
    }
    else {
        message.innerHTML += "Invalid password";
        password.setAttribute("class", "invalid");
    }
    return isMatch;
}

