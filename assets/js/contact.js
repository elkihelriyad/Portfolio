import {countryPicker,flagPosition} from './countries.js';

const contactMessages={
  fr:{
    required:'Veuillez remplir ce champ.',
    email:'Saisissez une adresse e-mail valide.',
    phone:'Vérifiez le numéro et son indicatif (6 à 15 chiffres au total).',
    consent:'Veuillez accepter l’envoi de vos informations.',
    pending:'Envoi en cours…',
    success:'Merci, votre message a été envoyé.',
    error:'Envoi non confirmé. Votre texte est conservé. Réessayez ou contactez-moi par e-mail.',
    limited:'Trop de tentatives. Réessayez dans quelques minutes.'
  },
  en:{
    required:'Please fill in this field.',
    email:'Enter a valid email address.',
    phone:'Check your phone number and country code (6 to 15 digits in total).',
    consent:'Please agree to send your information.',
    pending:'Sending…',
    success:'Thanks, your message has been sent.',
    error:'Submission unconfirmed. Your draft is still here. Try again or email me.',
    limited:'Too many attempts. Please try again in a few minutes.'
  },
  ar:{
    required:'يرجى ملء هذا الحقل.',
    email:'أدخل عنوان بريد إلكتروني صالحًا.',
    phone:'تحقق من رقم الهاتف ورمز البلد (من 6 إلى 15 رقمًا إجمالًا).',
    consent:'يرجى الموافقة على إرسال معلوماتك.',
    pending:'جارٍ الإرسال…',
    success:'شكرًا، تم إرسال رسالتك.',
    error:'تعذر تأكيد الإرسال. ما زالت رسالتك هنا. حاول مجددًا أو راسلني بالبريد الإلكتروني.',
    limited:'محاولات كثيرة. يرجى إعادة المحاولة بعد بضع دقائق.'
  }
};

function internationalNumber(raw,dial){
  const value=raw.trim().replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)&15))
    .replace(/[\u200e\u200f\u061c]/g,'').replace(/^00/,'+');
  if(!value)return '';
  if(!/^\+?[\d\s().-]+$/.test(value))return null;
  const digits=value.replace(/\D/g,'');
  if(digits.length<6)return null;
  if(value.startsWith('+'))return /^[1-9]\d{5,14}$/.test(digits)?'+'+digits:null;
  // Remove the domestic trunk prefix only where the local convention is known.
  const local=['+212','+33'].includes(dial)?digits.replace(/^0/,''):digits;
  if(local.length<6 || dial.length-1+local.length>15)return null;
  return dial+' '+local;
}

export function contactForm(form){
  const text=contactMessages[document.documentElement.lang]||contactMessages.fr;
  const button=form.querySelector('button[type=submit]');
  const feedback=form.querySelector('.feedback');
  const status=feedback.querySelector('[role=status]');
  const fallback=feedback.querySelector('a');
  const fields=[...form.querySelectorAll('input:not([hidden]),textarea,select')];
  const dial=form.elements.dial;
  const phone=form.elements.phone;
  const code=form.querySelector('.calling b');
  const flag=form.querySelector('.flag');
  const countryButton=countryPicker(dial);
  let sending=false;

  function announce(state,message){
    if(state)feedback.dataset.state=state;
    else delete feedback.dataset.state;
    fallback.hidden=state!=='error';
    status.textContent=message;
  }
  function validate(field){
    let message='';
    if(field.type==='checkbox'&&!field.checked)message=text.consent;
    else if(field.required&&!field.value.trim())message=text.required;
    else if(field.type==='email'&&(field.validity.typeMismatch||!/@[^@]+\.[^@.]+$/.test(field.value.trim())))message=text.email;
    else if(field===phone&&internationalNumber(phone.value,dial.value)===null)message=text.phone;
    field.setCustomValidity(message);
  }
  function updateDial(){
    const option=dial.selectedOptions[0];
    countryButton.setAttribute('aria-label',dial.getAttribute('aria-label')+' · '+option.textContent);
    code.textContent=dial.value;
    flag.style.backgroundPosition=flagPosition(option);
    validate(phone);
  }
  dial.addEventListener('change',updateDial);
  updateDial();
  for(const field of fields){
    field.addEventListener('input',()=>{
      validate(field);
      if(!sending)announce('','');
    });
  }

  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(sending)return;
    fields.forEach(validate);
    if(!form.reportValidity())return;
    const data=new FormData(form);
    for(const key of ['name','email','subject','address','message'])data.set(key,data.get(key).trim());
    if(!data.get('address'))data.delete('address');
    const number=internationalNumber(phone.value,dial.value);
    data.delete('dial');
    if(number)data.set('phone',number);
    else data.delete('phone');

    sending=true;
    const controls=[...fields,button,countryButton];
    controls.forEach(el=>el.disabled=true);
    form.setAttribute('aria-busy','true');
    announce('pending',text.pending);
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),20000);
    try{
      const response=await fetch(form.action,{
        method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal
      });
      if(response.status===429){
        announce('error',text.limited);
        return;
      }
      const result=await response.json();
      if(!response.ok||result.ok===false||result.error||result.errors?.length||
        !(result.ok===true||result.next))throw Error('Unconfirmed submission');
      form.reset();
      fields.forEach(field=>field.setCustomValidity(''));
      updateDial();
      announce('success',text.success);
    }catch{
      announce('error',text.error);
    }finally{
      clearTimeout(timer);
      sending=false;
      controls.forEach(el=>el.disabled=false);
      form.removeAttribute('aria-busy');
    }
  });
  // Keep built-in form validation when JavaScript is unavailable.
  form.noValidate=true;
}
