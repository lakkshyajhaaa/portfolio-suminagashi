"use client";

import { Component, type ReactNode } from "react";

/** Drops a decorative part of the scene if it fails (no WebGL, blocked download) instead of taking the page down. */
export default class SafeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
