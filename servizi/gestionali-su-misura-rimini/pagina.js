(() => {
  const cases = document.querySelectorAll('.entries button');
  const results = document.querySelectorAll('.resolution > div');
  cases.forEach((button,index) => button.addEventListener('click', () => {
    cases.forEach((item,i) => item.setAttribute('aria-pressed',String(i===index)));
    results.forEach((result,i) => result.hidden=i!==index);
  }));
})();
