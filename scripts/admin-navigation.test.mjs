import test from "node:test";
import assert from "node:assert/strict";
import { dashboardPanelFromHash, photoViewFromHash, dashboardPanels } from "../app/admin/navigationState.ts";
test("dashboard tabs restore from Back, Forward and deep links",()=>{for(const panel of dashboardPanels) assert.equal(dashboardPanelFromHash("#"+panel),panel);assert.equal(dashboardPanelFromHash(""),"overview");assert.equal(dashboardPanelFromHash("#unknown"),"overview")});
test("photo task history keeps both upload destinations and management reachable",()=>{for(const hash of ["", "#upload", "#upload-album", "#upload-more"]) assert.equal(photoViewFromHash(hash),"upload");for(const hash of ["#manage", "#dates"])assert.equal(photoViewFromHash(hash),"manage")});
