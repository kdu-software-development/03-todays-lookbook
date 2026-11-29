import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './studio.css'
import App from './App.tsx'
import {loadClothingPrices} from './data/exactShopping'

await loadClothingPrices()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

import './creator.css'

import './refinement.css'

import './editorial-motion.css'

import './curation.css'
import './start-question.css'

import './personal-beauty.css'

import './saved-wardrobe.css'

import './shopping.css'

import './account-dashboard.css'
