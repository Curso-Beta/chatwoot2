# Cards de links da tela inicial do widget, por inbox id (config/widget_home_links.yml)
WIDGET_HOME_LINKS = begin
  path = Rails.root.join('config/widget_home_links.yml')
  File.exist?(path) ? YAML.load_file(path, aliases: true).to_h.transform_keys(&:to_i).freeze : {}.freeze
end
