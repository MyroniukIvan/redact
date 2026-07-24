import { Broker } from '../../domain/model/broker';
import { Identity } from '../../domain/model/identity';
import { LeakCheckAdapter } from './leakcheck.adapter';

const identity = Object.assign(new Identity(), { email: 'a@b.com' });
const broker = Object.assign(new Broker(), { baseUrl: 'https://leakcheck.io/api' });

describe('LeakCheckAdapter', () => {
  const adapter = new LeakCheckAdapter();

  afterEach(() => jest.restoreAllMocks());

  it('maps sources to findings with dates', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          found: 1,
          fields: ['email'],
          sources: [{ name: 'Wattpad.com', date: '2020-05' }],
        }),
      ),
    );

    const res = await adapter.scan(identity, broker);

    expect(res).toHaveLength(1);
    expect(res[0]).toMatchObject({
      externalProfileId: 'lc:Wattpad.com',
      matchedFields: { breach: 'Wattpad.com', date: '2020-05', source: 'leakcheck' },
    });
  });

  it('returns [] when nothing found', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ success: false })));
    expect(await adapter.scan(identity, broker)).toEqual([]);
  });
});
