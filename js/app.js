/* ===== AVVIO ===== */
(function(){
  LAB.buildShell();
  LAB.isInside() ? LAB.showMap() : LAB.showEntrance();
  LAB.requireName();
})();
