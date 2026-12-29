import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useSite } from '../lib/site.jsx';
import { rupees } from '../lib/format.js';
import { formLink, noteOf, rollOf, upiLink } from '../lib/pay.js';
import { Page } from '../components/Page.jsx';
import './Shirt.css';

export default function ShirtPage() {
  const { shirt } = useSite();
  const open = shirt.price && shirt.upi && shirt.form;
  return <Page title="Fest T-shirt" wide={!!open}>
    {open ? <Order shirt={shirt} /> : <p className="note">The design, price and sizes will be announced.</p>}
  </Page>;
}

function Order({ shirt }) {
  const [name, setName] = useState(''), [roll, setRoll] = useState(''), [size, setSize] = useState('');
  const [side, setSide] = useState('front'), [qr, setQr] = useState(''), [copied, setCopied] = useState('');
  const ready = name.trim().length > 1 && rollOf(roll).length > 3 && size;
  const price = rupees(shirt.price), note = noteOf({ name, roll });
  const pay = ready ? upiLink({ upi: shirt.upi, payee: shirt.payee, amount: shirt.price, note }) : '';

  useEffect(() => {
    let live = true;
    setQr('');
    if (pay) QRCode.toDataURL(pay, { width: 560, margin: 4 }).then(url => live && setQr(url));
    return () => { live = false; };
  }, [pay]);

  const copy = () => navigator.clipboard.writeText(shirt.upi).then(() => setCopied('UPI ID copied.'), () => setCopied('Could not copy. Press and hold the UPI ID to copy it.'));

  return <div className="order">
    <aside className="order-shirt">
      <div className="order-photo"><img className={side} src={`/merch/merch-${side}.png`} width="1755" height="2194" alt={`Fest T-shirt, ${side}`} /></div>
      <p className="price">{price}</p>
      <div className="order-options" role="group" aria-label="T-shirt view">{['front', 'back'].map(s => <button key={s} type="button" aria-pressed={side === s} onClick={() => setSide(s)}>{s === 'front' ? 'Front' : 'Back'}</button>)}</div>
    </aside>

    <ol className="order-steps">
      <li>
        <h2>Your details</h2>
        <div className="order-fields">
          <div className="field"><label htmlFor="shirt-name">Full name</label><input id="shirt-name" autoComplete="name" maxLength={60} value={name} onChange={e => setName(e.target.value)} /></div>
          <div className="field"><label htmlFor="shirt-roll">Roll number</label><input id="shirt-roll" autoCapitalize="characters" maxLength={20} value={roll} onChange={e => setRoll(e.target.value)} /></div>
        </div>
        <fieldset><legend>Size</legend><div className="order-options sizes">{shirt.sizes.map(s => <label key={s}><input className="sr" type="radio" name="shirt-size" value={s} checked={size === s} onChange={() => setSize(s)} /><span>{s}</span></label>)}</div></fieldset>
      </li>

      <li>
        <h2>Pay {price}</h2>
        {!ready ? <p className="order-wait">Add your name, roll number and size to get your payment QR.</p> : <div className="order-pay">
          <div className="order-qr">{qr && <img src={qr} width="560" height="560" alt={`UPI QR code to pay ${price} to ${shirt.payee}`} />}<p>Scan with any UPI app</p></div>
          <div className="order-to">
            <a className="btn phone-only" href={pay}>Pay {price} in a UPI app</a>
            <dl>
              <div><dt>Pay to</dt><dd>{shirt.payee}</dd></div>
              <div><dt>UPI ID</dt><dd className="order-upi"><span>{shirt.upi}</span><button className="text" type="button" onClick={copy}>Copy</button></dd></div>
              <div><dt>Payment note</dt><dd>{note}</dd></div>
            </dl>
            <p role="status">{copied}</p>
          </div>
        </div>}
      </li>

      <li>
        <h2>Send your proof</h2>
        <p>Your order counts only after you submit the form with your UTR number and payment screenshot.</p>
        {ready ? <a className="btn" href={formLink(shirt.form, shirt.formEntries, { name: name.trim(), roll: rollOf(roll), size })} target="_blank" rel="noreferrer">I have paid, open the form</a> : <button className="btn" type="button" disabled>I have paid, open the form</button>}
      </li>
    </ol>
  </div>;
}
