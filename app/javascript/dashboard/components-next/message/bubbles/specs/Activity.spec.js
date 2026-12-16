import { defineComponent, ref } from 'vue';
import { mount } from '@vue/test-utils';
import Activity from '../Activity.vue';
import { provideMessageContext } from '../../provider.js';

const maliciousContent =
  'Conversation was resolved by <img src="https://example.com/tracker.png" onerror="alert(1)">Agent';

const mountActivity = (activityContent = maliciousContent) => {
  const TestHost = defineComponent({
    components: { Activity },
    setup() {
      provideMessageContext({
        content: ref(activityContent),
        createdAt: ref(1_723_456_789),
      });
    },
    template: '<Activity />',
  });

  return mount(TestHost, {
    global: {
      stubs: {
        BaseBubble: { template: '<div><slot /></div>' },
      },
    },
  });
};

describe('Activity', () => {
  it('renders activity content as plain text', () => {
    const wrapper = mountActivity();
    const content = wrapper.find('span');

    expect(content.text()).toBe(maliciousContent);
    expect(content.find('img').exists()).toBe(false);
    expect(content.html()).toContain('&lt;img');
  });

  it('renders whatsapp group joins and leaves as small compact lines', () => {
    const wrapper = mountActivity(
      '+5521999998888 entrou no grupo\n+5511988887777 saiu do grupo'
    );
    const lines = wrapper.find('[data-bubble-name="group-participation"]');

    expect(lines.exists()).toBe(true);
    expect(lines.classes()).toContain('text-[11px]');
    expect(lines.text().replace(/\s+/g, ' ')).toBe(
      '+ +55 21 99999-8888 entrou− +55 11 98888-7777 saiu'
    );
  });

  it('keeps the regular bubble for other activity messages', () => {
    const wrapper = mountActivity('Fulano entrou no grupo de estudos');

    expect(
      wrapper.find('[data-bubble-name="group-participation"]').exists()
    ).toBe(false);
  });
});
