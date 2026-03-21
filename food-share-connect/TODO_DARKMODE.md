# TODO: Fix Dark Mode Toggle

## Problem
Dark mode toggle saves preference to localStorage but the `.dark` CSS class is never applied to the document.

## Plan
1. Add useEffect in App.tsx to read darkMode preference from localStorage on mount
2. Apply `dark` class to document.documentElement when dark mode is enabled

## Status: COMPLETED ✅
1. Added useEffect in App.tsx to apply dark mode preference on mount
2. Added immediate dark mode application in Profile.tsx when toggle is changed


