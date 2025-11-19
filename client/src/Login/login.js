import React from "react";
import "./login.css";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

export default function Login() {
  return (
    <div className="loginBody">
      <div className="container">
        <input type="checkbox" id="flip" />
        <div className="cover">
          <div className="front">
            <img src="images/frontImg.jpg" alt="" />
            <div className="text">
              <span className="text-1">Every new friend is a new adventure</span>
              <span className="text-2">Let's get connected</span>
            </div>
          </div>
          <div className="back">
            <div className="text">
              <span className="text-1">Complete miles of journey with one step</span>
              <span className="text-2">Let's get started</span>
            </div>
          </div>
        </div>
        <div className="forms">
          <div className="form-content">
            <LoginForm />
            <SignupForm />
          </div>
        </div>
      </div>
    </div>
  );
}