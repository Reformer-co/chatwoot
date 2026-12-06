# Reformer & Co: Dashboard App como bloco na coluna do contato (à direita da conversa),
# em vez de aba. Configurável por app, ao lado do show_on_sidebar da fazer.ai.
class AddShowOnContactPanelToDashboardApps < ActiveRecord::Migration[7.1]
  def change
    add_column :dashboard_apps, :show_on_contact_panel, :boolean, default: false, null: false
  end
end
