// @ts-nocheck
// Base class of the app: a React class component whose markup comes from template.jsx,
// fed with the values computed by renderVals() in logic.js.
import { Component } from "react";
import render from "./template";

export class DCLogic extends Component {
  render() {
    return render(this.renderVals());
  }
}
