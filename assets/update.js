(() => {
  'use strict';
  const bindPreview = (id, messageId, message) => {
    const form = document.getElementById(id);
    if (!form) return;
    form.addEventListener('submit', event => {
      event.preventDefault();
      const status = document.getElementById(messageId);
      if (status) status.textContent = message;
    });
  };
  bindPreview('uploadPreview', 'uploadMsg', 'Preview only: uploads are not connected. Nothing was stored or sent.');
  bindPreview('authorityPreview', 'authorityMsg', 'Preview only: verification requests are not connected. Nothing was sent.');
  bindPreview('reportPreview', 'reportMsg', 'Preview only: reports are not connected to a moderation queue. Nothing was sent.');

  document.querySelectorAll('.ai-suggest').forEach(button => button.addEventListener('click', () => {
    location.href = `courses.html?q=${encodeURIComponent(button.textContent.replace('Find ', '').replace('Show ', '').trim())}`;
  }));

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const nodes = [...document.querySelectorAll('.feature-card,.course-card,.panel')];
    document.documentElement.classList.add('js-reveal');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
    }), { threshold: .05 });
    nodes.forEach(node => { node.classList.add('reveal-target'); observer.observe(node); });
  }

  const facultySearch = document.getElementById('facultySearch');
  facultySearch?.addEventListener('input', () => {
    const query = facultySearch.value.toLocaleLowerCase();
    document.querySelectorAll('#facultyList .course-card').forEach(card => { card.hidden = !card.textContent.toLocaleLowerCase().includes(query); });
  });

  const aiForm = document.getElementById('aiPreview');
  const aiChat = document.getElementById('aiChat');
  const catalog = window.UniBuddy_CATALOGUE;
  function localAnswer(question) {
    if (window.BuddyCore) return window.BuddyCore.answer(question, catalog).text;
    return 'This preview has no connected AI provider or approved private-document retrieval. Try a course code to search the included sample catalogue.';
  }
  aiForm?.addEventListener('submit', event => {
    event.preventDefault();
    const input = aiForm.querySelector('input'); const question = input?.value.trim();
    if (!question || !aiChat) return;
    const user = document.createElement('p'); user.className = 'ai-bubble user'; user.textContent = question;
    const answer = document.createElement('p'); answer.className = 'ai-bubble buddy'; answer.textContent = localAnswer(question);
    aiChat.append(user, answer); input.value = ''; answer.scrollIntoView({ block: 'nearest' });
  });
})();
