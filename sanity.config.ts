import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';
import {schemaTypes} from './sanity/schemaTypes';
export default defineConfig({name:'growth-clarity',title:'Growth Clarity Co.',projectId:process.env.SANITY_STUDIO_PROJECT_ID||process.env.NEXT_PUBLIC_SANITY_PROJECT_ID||'unconfigured',dataset:process.env.SANITY_STUDIO_DATASET||process.env.NEXT_PUBLIC_SANITY_DATASET||'production',plugins:[structureTool()],schema:{types:schemaTypes}});
