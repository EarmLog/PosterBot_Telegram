def registrar_blueprints(app):
    from api.auth import auth_bp
    from api.groups import groups_bp
    from api.health import health_bp
    from api.logs import logs_bp
    from api.posts import posts_bp
    from api.settings import settings_bp
    from api.stats import stats_bp
    from api.telegram import telegram_bp

    for bp in (
        health_bp,
        auth_bp,
        posts_bp,
        groups_bp,
        settings_bp,
        telegram_bp,
        logs_bp,
        stats_bp,
    ):
        app.register_blueprint(bp, url_prefix="/api")
