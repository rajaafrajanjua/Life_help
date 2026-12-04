export default function FakePage503() {
  return (
    <>
      <style>{`
        *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
        body { background:#fff; font-family:arial,sans-serif; }

        .page {
          min-height:100vh;
          display:flex;
          align-items:center;
          justify-content:center;
          padding:40px 20px;
        }

        .container { max-width:560px; width:100%; }

        .icon-row {
          display:flex;
          align-items:center;
          gap:20px;
          margin-bottom:28px;
        }

        .sad-face {
          font-size:72px;
          color:#dadce0;
          line-height:1;
          user-select:none;
        }

        .title-block h1 {
          font-size:clamp(20px,4vw,26px);
          font-weight:400;
          color:#202124;
          margin-bottom:5px;
          letter-spacing:-0.3px;
        }

        .error-code {
          font-size:13px;
          color:#70757a;
          font-family:monospace;
          letter-spacing:0.5px;
        }

        .divider {
          height:1px;
          background:#dadce0;
          margin:22px 0;
        }

        .body-text {
          font-size:14px;
          color:#3c4043;
          line-height:1.8;
          margin-bottom:20px;
        }

        .details-block {
          background:#f8f9fa;
          border:1px solid #dadce0;
          border-radius:4px;
          padding:14px 16px;
          margin-bottom:24px;
        }

        .details-label {
          font-size:11px;
          font-weight:bold;
          text-transform:uppercase;
          letter-spacing:0.5px;
          color:#202124;
          margin-bottom:7px;
        }

        .details-block p {
          font-size:12px;
          color:#5f6368;
          line-height:1.8;
          font-family:monospace;
        }

        .btn-row {
          display:flex;
          gap:10px;
          flex-wrap:wrap;
          margin-bottom:28px;
        }

        .btn-reload {
          background:#1a73e8;
          color:#fff;
          border:none;
          border-radius:4px;
          padding:9px 22px;
          font-size:14px;
          cursor:pointer;
          font-family:arial,sans-serif;
          transition:background 0.15s;
        }

        .btn-reload:hover { background:#1557b0; }

        .btn-details {
          background:none;
          color:#1a73e8;
          border:none;
          padding:9px 16px;
          font-size:14px;
          cursor:pointer;
          font-family:arial,sans-serif;
          border-radius:4px;
          transition:background 0.15s;
        }

        .btn-details:hover { background:#f0f4ff; }

        .footer-links { display:flex; gap:20px; flex-wrap:wrap; }

        .footer-btn {
          font-size:12px;
          color:#1a73e8;
          text-decoration:none;
          background:none;
          border:none;
          cursor:pointer;
          font-family:arial,sans-serif;
          padding:0;
        }

        .footer-btn:hover { text-decoration:underline; }
      `}</style>

      <div className="page">
        <div className="container">

          <div className="icon-row">
            <div className="sad-face">&#128577;</div>
            <div className="title-block">
              <h1>Service Unavailable</h1>
              <div className="error-code">HTTP ERROR 503</div>
            </div>
          </div>

          <div className="divider" />

          <p className="body-text">
            The server is temporarily unable to service your request due to
            maintenance downtime or capacity problems. Please try again later.
          </p>

          <div className="details-block">
            <div className="details-label">Details</div>
            <p>
              Server: nginx/1.24.0<br />
              Date: {new Date().toUTCString()}<br />
              Request: GET / HTTP/1.1<br />
              Status: 503 Service Unavailable<br />
              Retry-After: 3600
            </p>
          </div>

          <div className="btn-row">
            <button className="btn-reload" onClick={() => window.location.reload()}>
              Reload
            </button>
            <button className="btn-details" onClick={() => {}}>
              Details
            </button>
          </div>

          <div className="footer-links">
            <button className="footer-btn" onClick={() => {}}>Help</button>
            <button className="footer-btn" onClick={() => {}}>Privacy</button>
            <button className="footer-btn" onClick={() => {}}>Terms</button>
          </div>

        </div>
      </div>
    </>
  );
}
