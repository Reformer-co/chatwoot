# Lets a dashboard app render in the conversation's contact panel instead of a conversation tab.
# Configured per app, next to show_on_sidebar.
class AddShowOnContactPanelToDashboardApps < ActiveRecord::Migration[7.1]
  def change
    add_column :dashboard_apps, :show_on_contact_panel, :boolean, default: false, null: false
  end
end
