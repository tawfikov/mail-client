document.addEventListener('DOMContentLoaded', function() {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);

  // By default, load the inbox
  load_mailbox('inbox');

  document.querySelector('#compose-form').onsubmit = function(event) {
    event.preventDefault();
    const recipients = document.querySelector('#compose-recipients').value
    const subject = document.querySelector('#compose-subject').value
    const body = document.querySelector('#compose-body').value

    fetch('/emails', {
      method: 'POST',
      body: JSON.stringify({
        recipients: recipients,
        subject: subject,
        body: body
      })
    })
    .then(response => response.json())
    .then(result => {
      console.log(result);
      load_mailbox('sent');
    });
  };
});

function compose_email() {

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#email-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
}

function load_mailbox(mailbox) {
  
  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#email-view').style.display = 'none';

  // Show the mailbox name
  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  fetch(`/emails/${mailbox}`)
  .then(response => response.json())
  .then(emails => {
    console.log(emails);
    emails.forEach(email => {
      const email_div = document.createElement('div');
      email_div.classList.add('email_div');
      email_div.innerHTML = 
        `
        <strong>${email.sender}</strong> . ${email.subject}    
        <span style="position: absolute; right: 110px;">${email.timestamp}</span>
        `; 
      email_div.style.backgroundColor = '#fafafa';
      email_div.onclick = function(event) {
        fetch(`/emails/${email.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            read: true
          })
        })
      }

      if (email.read) {
            email_div.style.backgroundColor = '#d4d4d4';
          }
      
      
        
      
      document.querySelector('#emails-view').append(email_div);
      email_div.addEventListener('click', function() {
        fetch(`/emails/${email.id}`)
        .then(response => response.json())
        .then(email => {
          console.log(email);

          document.querySelector('#emails-view').style.display = 'none';
          document.querySelector('#compose-view').style.display = 'none';
          document.querySelector('#email-view').style.display = 'block';


          document.querySelector('#sender').innerHTML = email.sender;
          document.querySelector('#recipients').innerHTML = email.recipients;
          document.querySelector('#timestamp').innerHTML = email.timestamp;
          document.querySelector('#subject').innerHTML = email.subject;
          document.querySelector('#body').innerHTML = email.body;

          const reply = document.querySelector('#reply-btn');
          reply.addEventListener('click', function() {
          compose_email(email.id)
          document.querySelector('#compose-recipients').value = email.sender;
          let sub = email.subject;
          if (!sub.startsWith('Re: ')) {
            sub = 'Re: ' + sub;
          }
          document.querySelector('#compose-subject').value = sub;
          document.querySelector('#compose-body').value = `On ${email.timestamp} ${email.sender} wrote: "${email.body}"`;

        })
        })
      })

      

      if (mailbox !== 'sent') {
        const arch_btn = document.createElement('button');
        arch_btn.classList.add('arch-btn');
        email_div.append(arch_btn);
        if (mailbox === 'inbox') {
          arch_btn.textContent = 'Archive';
          arch_btn.addEventListener('click', function(event) {
            event.stopPropagation();
            fetch(`/emails/${email.id}`, {
              method: 'PUT',
              body: JSON.stringify({
                archived: true
              })
            })
            .then(() => {
              load_mailbox('inbox');
            })
          })
        }

        if (mailbox === 'archive') {
          arch_btn.textContent = 'Unarchive';
          arch_btn.addEventListener('click', function(event) {
            event.stopPropagation();
            fetch(`/emails/${email.id}`, {
              method: 'PUT',
              body: JSON.stringify({
                archived: false
              })
            })
            .then(() => {
              load_mailbox('inbox');
            })
            
          })
        }
      }
    })
  })
}
