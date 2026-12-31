import test from "node:test";
import assert from "node:assert/strict";
import { dashboardPanelFromHash, photoViewFromHash, dashboardPanels, editorSections, editorSectionFromHash, photoUploadExitReason } from "../app/admin/navigationState.ts";
test("dashboard tabs restore from Back, Forward and deep links",()=>{for(const panel of dashboardPanels) assert.equal(dashboardPanelFromHash("#"+panel),panel);assert.equal(dashboardPanelFromHash(""),"overview");assert.equal(dashboardPanelFromHash("#unknown"),"overview")});
test("photo task history keeps both upload destinations and management reachable",()=>{for(const hash of ["", "#upload", "#upload-album", "#upload-more"]) assert.equal(photoViewFromHash(hash),"upload");for(const hash of ["#manage", "#dates"])assert.equal(photoViewFromHash(hash),"manage")});

test("editor deep link history only targets known sections",()=>{for(const section of editorSections) assert.equal(editorSectionFromHash("#"+section),section); for(const hash of ["","#unknown","#manage","#owner-credit"]) assert.equal(editorSectionFromHash(hash),null)});

test("photo upload guard warns only while a draft remains or upload is active",()=>{
 assert.equal(photoUploadExitReason(false, []),null);
 assert.equal(photoUploadExitReason(false, ["complete","complete"]),null);
 for(const status of ["queued","error"]) assert.equal(photoUploadExitReason(false, ["complete",status]),"unfinished");
 assert.equal(photoUploadExitReason(true, ["complete"]),"uploading");
 assert.equal(photoUploadExitReason(false, ["uploading"]),"uploading");
});
