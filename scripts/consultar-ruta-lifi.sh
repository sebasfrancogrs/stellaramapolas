#!/usr/bin/env bash
# Consulta de SOLO LECTURA a LI.FI: ¿cuánto USDC (Stellar, emisor Circle) se recibiría por N COPm (Celo)?
# No usa billeteras, no firma, no crea órdenes ni llama a /stepTransaction. Uso: ./scripts/consultar-ruta-lifi.sh 20000
set -euo pipefail
COPM=${1:-20000}
COPM_CELO=0x8A567e2aE79CA692Bd748aB832081C45de4041eA          # StableTokenCOP de Mento, Celo (18 decimales)
USDC_STELLAR_SAC=CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75  # SAC de USDC-GA5ZSEJY… (Circle, mainnet)
MONTO=$(python3 -c "print($COPM * 10**18)")
date -u +"Consulta: %Y-%m-%dT%H:%M:%SZ"
curl -s -X POST https://li.quest/v1/advanced/routes -H 'content-type: application/json' \
  -d "{\"fromChainId\":42220,\"toChainId\":1201081091099710,\"fromTokenAddress\":\"$COPM_CELO\",\"toTokenAddress\":\"$USDC_STELLAR_SAC\",\"fromAmount\":\"$MONTO\",\"options\":{\"slippage\":0.03}}" |
python3 -c '
import json,sys
d=json.load(sys.stdin); rs=d.get("routes",[])
if not rs: print("Sin ruta disponible:", json.dumps(d.get("unavailableRoutes",{}))[:800]); sys.exit(0)
r=rs[0]
print("Recibe:", int(r["toAmount"])/1e7, "USDC | mínimo:", int(r["toAmountMin"])/1e7, "| gas USD:", r.get("gasCostUSD"))
for s in r["steps"]:
  print("Herramienta:", s["tool"], "| tiempo s:", s["estimate"].get("executionDuration"))
  print("  Comisiones:", [(f["name"], f.get("amountUSD")) for f in s["estimate"].get("feeCosts",[])])
  print("  Pasos:", [(i["tool"], i["action"]["fromToken"]["symbol"]+"->"+i["action"]["toToken"]["symbol"]) for i in s.get("includedSteps",[])])
'
