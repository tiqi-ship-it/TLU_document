#include <iostream>

using namespace std;

/* Các khai báo */

typedef char Pt;

typedef struct Nt
{
    Pt ND;
    Nt* LK_Trai;
    Nt* LK_Phai;
} Nut;

typedef Nut* BieuThuc;

/* Khai báo hàm */

BieuThuc KhoiTao();

void ThemNutLa(BieuThuc &B, Pt X);

void TaoCayBT(BieuThuc &B, Pt *X, int n, int i);

void DuyetGiua(BieuThuc B);

void DuyetTruoc(BieuThuc B);

void DuyetSau(BieuThuc B);

int GiaTri(BieuThuc B);

/* Chuong trình chính */

int main()
{
    BieuThuc B = KhoiTao();

    Pt X[] = {'B','-','*','/','+','3','8','2','5','7'};

    int n = 9;

    TaoCayBT(B, X, n, 1);

    cout << "Bieu thuc trung to la:\n";
    DuyetGiua(B);

    cout << endl;

    cout << "Gia tri bieu thuc la: ";
    cout << GiaTri(B) << endl;

    cout << "Bieu thuc hau to la:\n";
    DuyetSau(B);

    cout << "\nBieu thuc tien to la:\n";
    DuyetTruoc(B);

    return 0;
}

/* Ð?nh nghia hàm */

BieuThuc KhoiTao()
{
    return NULL;
}

void ThemNutLa(BieuThuc &B, Pt X)
{
    B = new Nut;

    B->ND = X;

    B->LK_Trai = NULL;
    B->LK_Phai = NULL;
}

void TaoCayBT(BieuThuc &B, Pt *X, int n, int i)
{
    ThemNutLa(B, X[i]);

    if ((i*2 <= n) && (X[i*2] != 'B'))
        TaoCayBT(B->LK_Trai, X, n, i*2);

    if ((i*2+1 <= n) && (X[i*2+1] != 'B'))
        TaoCayBT(B->LK_Phai, X, n, i*2+1);
}

void DuyetGiua(BieuThuc B)
{
    if(B != NULL)
    {
        bool daungoac =
            (B->LK_Trai != NULL || B->LK_Phai != NULL);

        if(daungoac) cout << "(";

        DuyetGiua(B->LK_Trai);

        cout << B->ND;

        DuyetGiua(B->LK_Phai);

        if(daungoac) cout << ")";
    }
}

int GiaTri(BieuThuc B)
{
    if (B->LK_Phai == NULL &&
        B->LK_Trai == NULL)

        return (B->ND - '0');

    else if (B->ND == '+')
        return GiaTri(B->LK_Trai)
             + GiaTri(B->LK_Phai);

    else if (B->ND == '-')
        return GiaTri(B->LK_Trai)
             - GiaTri(B->LK_Phai);

    else if (B->ND == '*')
        return GiaTri(B->LK_Trai)
             * GiaTri(B->LK_Phai);

    else if (B->ND == '/')
        return GiaTri(B->LK_Trai)
             / GiaTri(B->LK_Phai);

    return 0;
}

void DuyetTruoc(BieuThuc B)
{
    if(B != NULL)
    {
        cout << B->ND << " ";

        DuyetTruoc(B->LK_Trai);

        DuyetTruoc(B->LK_Phai);
    }
}

void DuyetSau(BieuThuc B)
{
    if(B != NULL)
    {
        DuyetSau(B->LK_Trai);

        DuyetSau(B->LK_Phai);

        cout << B->ND << " ";
    }
}
