import { Broker } from '../../domain/model/broker';
import { Identity } from '../../domain/model/identity';
import { XposedOrNotAdapter } from './xposedornot.adapter';

const identity = Object.assign(new Identity(), { email: 'a@b.com', fullName: 'A B' });
const broker = Object.assign(new Broker(), { baseUrl: 'https://api.xposedornot.com/v1' });

describe('XposedOrNotAdapter', () => {
  const adapter = new XposedOrNotAdapter();

  afterEach(() => jest.restoreAllMocks());

  it('maps breaches to findings', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ breaches: [['Wattpad', 'Deezer']] })));

    const res = await adapter.scan(identity, broker);

    expect(res).toHaveLength(2);
    expect(res[0]).toMatchObject({
      externalProfileId: 'xon:Wattpad',
      matchedFields: { breach: 'Wattpad', source: 'xposedornot' },
    });
  });

  it('returns [] on 404 (clean email)', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));
    expect(await adapter.scan(identity, broker)).toEqual([]);
  });

  it('throws on other non-ok responses', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));
    await expect(adapter.scan(identity, broker)).rejects.toThrow(/xposedornot 500/);
  });
});
