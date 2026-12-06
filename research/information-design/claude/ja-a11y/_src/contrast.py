import json
def lum(h):
    h=h.lstrip('#'); r,g,b=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    f=lambda c: c/12.92 if c<=0.03928 else ((c+0.055)/1.055)**2.4
    return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)
def ratio(a,b):
    la,lb=sorted([lum(a),lum(b)],reverse=True); return (la+0.05)/(lb+0.05)
def table(tok):
    out=[]
    for fg,bg,kind,label in tok["contrast_pairs"]:
        row=[fg,bg,kind,label]
        for m in ("light","dark","light-more","dark-more"):
            r=ratio(tok["color"][fg][m],tok["color"][bg][m]); need=4.5 if kind=="text" else 3.0
            row.append((round(r,2), r>=need))
        out.append(row)
    return out
if __name__=="__main__":
    tok=json.load(open("tokens.json"))
    for r in table(tok):
        print(f"{r[0]:>14} on {r[1]:<15}", " ".join(f"{v:5.2f}{'' if ok else '✗'}" for v,ok in r[4:]))
