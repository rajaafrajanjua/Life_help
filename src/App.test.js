import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';

jest.mock('framer-motion', () => ({
  ...jest.requireActual('framer-motion'),
  useInView: () => true,
}));

beforeEach(() => {
  sessionStorage.clear();
  window.history.replaceState(null, '', '/');
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
});

test('the entry form requires submission and leaves all contact permissions unchecked', () => {
  sessionStorage.setItem('policy-cove-visited', '1');
  render(<App />);
  expect(screen.getByRole('dialog', { name: 'Discover Your Life Insurance Options' })).toBeInTheDocument();
  expect(screen.getByRole('main')).toBeInTheDocument();
  for (const label of ['First name', 'Last name', 'Email address', 'Phone number']) {
    expect(screen.getByLabelText(label)).toBeRequired();
  }
  expect(screen.getByRole('checkbox', { name: /by telephone/ })).not.toBeChecked();
  expect(screen.getByRole('checkbox', { name: /text messages/ })).not.toBeChecked();
  expect(screen.getByRole('checkbox', { name: /follow-up emails/ })).not.toBeChecked();
  expect(screen.queryByRole('button', { name: 'Continue without submitting' })).not.toBeInTheDocument();
  expect(sessionStorage.getItem('policy-cove-lead-submitted')).toBeNull();
});

test('a successful submission sends only selected permissions and opens the website', async () => {
  const originalFetch = global.fetch;
  const scroll = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true }),
  });
  global.fetch = fetchMock;
  try {
    window.history.replaceState(null, '', '/#contact');
    render(<App />);
    for (const [label, value] of Object.entries({
      'First name': 'Fictional',
      'Last name': 'Visitor',
      'Email address': 'visitor@example.com',
      'Phone number': '202-555-0100',
    })) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    fireEvent.click(screen.getByRole('checkbox', { name: /follow-up emails/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /by telephone/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue to Website' }));
    await waitFor(() => expect(screen.queryByText('Discover Your Life Insurance Options')).not.toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem('policy-cove-lead-submitted')).toBe('1');
    expect(window.location.pathname + window.location.hash).toBe('/');
    expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
    const [path, request] = fetchMock.mock.calls[0];
    expect(path).toBe('/api/submit-lead');
    expect(JSON.parse(request.body)).toMatchObject({
      phoneConsent: true, smsConsent: false, emailConsent: true, consentVersion: 'website-entry-v2',
    });
  } finally {
    scroll.mockRestore();
    global.fetch = originalFetch;
  }
});

test('the form opens the Privacy Policy without leaving the current form', () => {
  render(<App />);
  const dialog = screen.getByRole('dialog');
  const link = within(dialog).getByRole('link', { name: 'Privacy Policy' });
  expect(link).toHaveAttribute('href', '/privacy-policy.html');
  expect(link).toHaveAttribute('target', '_blank');
});
