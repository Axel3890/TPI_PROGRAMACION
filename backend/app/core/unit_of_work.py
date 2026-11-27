from sqlalchemy import text

from app.core.database import session_factory


class UnitOfWork:
    def __enter__(self):
        self.session = session_factory()
        return self

    def prepare_write(self) -> None:
        if self.session.get_bind().dialect.name == "sqlite":
            self.session.execute(text("BEGIN IMMEDIATE"))

    def __exit__(self, exc_type, exc_value, traceback):
        try:
            if exc_type is None:
                try:
                    self.session.commit()
                except Exception:
                    self.session.rollback()
                    raise
            else:
                self.session.rollback()
        finally:
            self.session.close()
