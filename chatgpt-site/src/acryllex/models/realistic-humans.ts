import * as THREE from 'three';
import {defineModel,type ModelCtx} from './types.ts';
import {buildPerson,PERSON_PARAMS,PERSON_POSES,type PersonPreset} from './person.ts';

/**
 * The library's anatomical adults: one explicit male and one explicit female body.
 * Each is its own mesh, modelled from MakeHuman's CC0 base mesh with that sex's macro targets (see
 * scripts/acryllex/build-humans.mjs) and skinned to a clean metre-scale rig. Neither is a scaled copy of the other.
 * Motion, named poses and keyed pose/IK tracks come from the shared human rig, so anything one body can do the other can.
 */
const PARAMS:Record<string,string>={...PERSON_PARAMS,hair:'true (default) shows the short hair cap',hairTone:'hair albedo relative to skin (default 0.8)',rough:'skin roughness 0.05 .. 1 (default 0.55)',mesh:'anatomical (default) | scanned: the clothed scanned avatar with the same rig and motion',body:'with mesh=scanned, a named avatar: brian | remy | james | leonard | megan | kate | louise'};
function build(ctx:ModelCtx,preset:PersonPreset){
 const p=buildPerson(ctx,preset);if(p)return p;
 const r=new THREE.Group();r.add(ctx.mesh(new THREE.CapsuleGeometry(0.2,1.3),{tone:0.8}));return {root:r,grounded:true};
}

export const humanMale=defineModel({
 id:'human-male',aliases:['anatomical-man','male-body','male-figure','man-anatomical'],
 describe:'Anatomically realistic adult MALE body (unclothed figure-study mesh, athletic build, short hair cap, real hands and feet) with true limb proportions; walks, runs, sits, types and takes every human pose, or follows a keyed pose/IK track for exact contacts with furniture.',
 params:PARAMS,poses:PERSON_POSES,size:'1.78 m',
 build:ctx=>build(ctx,{asset:'human-male',sex:'male',height:1.78}),
});

export const humanFemale=defineModel({
 id:'human-female',aliases:['anatomical-woman','female-body','female-figure','woman-anatomical'],
 describe:'Anatomically realistic adult FEMALE body (unclothed figure-study mesh modelled from female anatomy: narrower shoulders, wider pelvis, own limb proportions; short hair cap) with the same motion, poses and keyed pose/IK tracks as human-male.',
 params:PARAMS,poses:PERSON_POSES,size:'1.65 m',
 build:ctx=>build(ctx,{asset:'human-female',sex:'female',height:1.65}),
});
