from app.core.config import settings


class BlockchainService:
    """Safe boundary for a future real blockchain provider.

    This MVP intentionally does not fabricate anchors. A configured endpoint without
    an installed/implemented provider is reported as unavailable, never successful.
    """

    def status(self) -> str:
        required = (settings.BLOCKCHAIN_RPC_URL, settings.BLOCKCHAIN_NETWORK, settings.BLOCKCHAIN_CONTRACT_ADDRESS)
        return "UNAVAILABLE" if all(required) else "NOT_CONFIGURED"

    def verify_hash(self, credential_hash: str | None) -> dict:
        return {"status": self.status(), "verified": False}

    def anchor_hash(self, credential_hash: str) -> dict:
        return {"status": self.status(), "transaction_hash": None}
