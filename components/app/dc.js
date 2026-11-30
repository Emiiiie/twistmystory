// @ts-nocheck
// Base class of the app: a React class component whose markup comes from template.jsx,
// fed with the values computed by renderVals() in logic.js.
import { Component } from "react";
import render from "./template";

export class DCLogic extends Component {
  render() {
    // Nothing is shown until we know whether someone is signed in (avoids a flash of the home page).
    if (this.state && this.state.booting) return null;
    return render(this.renderVals());
  }
}
