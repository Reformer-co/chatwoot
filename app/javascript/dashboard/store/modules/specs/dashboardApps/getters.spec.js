import { getters } from '../../dashboardApps';

describe('#getters', () => {
  it('getRecords', () => {
    const state = {
      records: [
        {
          title: '1',
          content: [{ link: 'https://google.com', type: 'frame' }],
        },
      ],
    };
    expect(getters.getRecords(state)).toEqual(state.records);
  });
  it('getUIFlags', () => {
    const state = {
      uiFlags: {
        isFetching: true,
        isCreating: false,
        isDeleting: false,
      },
    };
    expect(getters.getUIFlags(state)).toEqual({
      isFetching: true,
      isCreating: false,
      isDeleting: false,
    });
  });

  it('getAppsOnSidebar', () => {
    const state = {
      records: [
        {
          id: 1,
          title: 'Zebra App',
          show_on_sidebar: true,
        },
        {
          id: 2,
          title: 'Alpha App',
          show_on_sidebar: true,
        },
        {
          id: 3,
          title: 'Beta App',
          show_on_sidebar: false,
        },
      ],
    };
    const result = getters.getAppsOnSidebar(state);
    expect(result).toHaveLength(2);
    expect(result[0].title).toEqual('Alpha App');
    expect(result[1].title).toEqual('Zebra App');
  });

  it('getAppsOnContactPanel', () => {
    const state = {
      records: [
        { id: 1, title: 'Zebra App', show_on_contact_panel: true },
        { id: 2, title: 'Alpha App', show_on_contact_panel: true },
        { id: 3, title: 'Beta App', show_on_sidebar: true },
        { id: 4, title: 'Gamma App' },
      ],
    };
    const result = getters.getAppsOnContactPanel(state);
    expect(result.map(app => app.title)).toEqual(['Alpha App', 'Zebra App']);
  });

  describe('getAppsOnConversationTabs', () => {
    const state = {
      records: [
        { id: 1, title: 'Tab App' },
        { id: 2, title: 'Panel App', show_on_contact_panel: true },
        { id: 3, title: 'Sidebar App', show_on_sidebar: true },
      ],
    };

    it('leaves contact panel apps out of the tabs of a regular conversation', () => {
      const result = getters.getAppsOnConversationTabs(state)(false);
      expect(result.map(app => app.id)).toEqual([1]);
    });

    it('keeps contact panel apps as tabs on a group conversation', () => {
      const result = getters.getAppsOnConversationTabs(state)(true);
      expect(result.map(app => app.id)).toEqual([1, 2]);
    });
  });
});
